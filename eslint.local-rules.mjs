import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src');

// Layers that must not be imported from a given layer (see AGENTS.md "Layering")
const FORBIDDEN_IMPORTS = {
  components: ['routes'],
  hooks: ['routes'],
  api: ['routes', 'components', 'hooks'],
  utils: ['routes', 'components', 'hooks', 'api']
};

const resolveImport = (source, filename) => {
  if (source.startsWith('.')) {
    return { target: path.resolve(path.dirname(filename), source) };
  }
  if (source.startsWith('@core/')) {
    return { target: path.join(SRC, source.slice('@core/'.length)) };
  }
  if (source.startsWith('@extra/')) {
    return { target: path.join(SRC, 'extra', source.slice('@extra/'.length)) };
  }
  const generated = /^@generated\/[^/]+\/(client)(\/|$)/.exec(source);
  if (generated) {
    return { generatedClient: true };
  }
  return null;
};

// An extra package (src/extra/<name>/src) mirrors the core layout, with
// "pages" playing the role of "routes"
const LAYER_ALIASES = { pages: 'routes' };

const locate = (absolutePath) => {
  const relative = path.relative(SRC, absolutePath);
  if (relative.startsWith('..')) return null;
  const raw = relative.split(path.sep);
  if (raw[0] !== 'extra') return { scope: 'core', raw, segments: raw };
  const insidePackageSrc = raw[2] === 'src';
  return {
    scope: insidePackageSrc ? `extra/${raw[1]}` : 'extra',
    raw,
    // files outside <package>/src (registry, index) belong to no layer
    segments: insidePackageSrc ? raw.slice(3) : []
  };
};

const layerOf = ({ segments }) => LAYER_ALIASES[segments[0]] ?? segments[0];

const isTypeOnly = (node) =>
  node.importKind === 'type' ||
  node.exportKind === 'type' ||
  (node.specifiers?.length > 0 &&
    node.specifiers.every((s) => s.importKind === 'type'));

const architecture = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      layer:
        'Layer "{{from}}" must not import from layer "{{to}}" (see AGENTS.md "Layering").',
      crossRoute:
        'A route must not import from another route ("{{to}}"); share through components/ or hooks/.',
      extraSeam: 'The core imports from src/extra only through "@extra/index".',
      generatedClient:
        'Generated clients are imported only inside src/api/** (see ADR-0001).'
    }
  },
  create(context) {
    const importer = locate(context.filename);
    if (!importer) return {};

    const check = (node) => {
      const source = node.source?.value;
      if (typeof source !== 'string') return;
      const resolved = resolveImport(source, context.filename);
      if (!resolved) return;

      if (resolved.generatedClient) {
        if (layerOf(importer) !== 'api' && !isTypeOnly(node)) {
          context.report({ node, messageId: 'generatedClient' });
        }
        return;
      }

      const target = locate(resolved.target);
      if (!target) return;

      if (importer.scope === 'core' && target.raw[0] === 'extra') {
        const entry = target.raw[1];
        if (
          target.raw.length > 2 ||
          (entry && !/^index(\.\w+)?$/.test(entry))
        ) {
          context.report({ node, messageId: 'extraSeam' });
        }
        return;
      }

      // Imports from an extra package into the core are the agreed public surface
      if (importer.scope !== target.scope) return;
      if (!importer.segments.length || !target.segments.length) return;

      const from = layerOf(importer);
      const to = layerOf(target);
      if (FORBIDDEN_IMPORTS[from]?.includes(to)) {
        context.report({ node, messageId: 'layer', data: { from, to } });
        return;
      }

      // Files directly in routes/ (or pages/) are the registry and may import any route
      const bothInFeatureFolders =
        from === 'routes' &&
        to === 'routes' &&
        importer.segments.length > 2 &&
        target.segments.length > 2;
      if (bothInFeatureFolders && importer.segments[1] !== target.segments[1]) {
        context.report({
          node,
          messageId: 'crossRoute',
          data: { to: target.segments[1] }
        });
      }
    };

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: (node) =>
        check({ source: node.source, importKind: 'value', specifiers: [] })
    };
  }
};

const disableDescription = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      missing: 'ESLint disable directives need a reason: add " -- <reason>".'
    }
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const isDisable = /^\s*eslint-disable(-next-line|-line)?(\s|$)/.test(
            comment.value
          );
          if (isDisable && !/\s--\s+\S/.test(comment.value)) {
            context.report({ loc: comment.loc, messageId: 'missing' });
          }
        }
      }
    };
  }
};

const todoTicket = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      missing: 'TODO must reference a ticket: "TODO(P4ADEV-1234): ...".'
    }
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (
            /\bTODO\b/.test(comment.value) &&
            !/\bTODO\(P4ADEV-\d+\)/.test(comment.value)
          ) {
            context.report({ loc: comment.loc, messageId: 'missing' });
          }
        }
      }
    };
  }
};

const unknownCastReason = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      missing: '"as unknown as" needs a one-line comment with the reason.'
    }
  },
  create(context) {
    return {
      TSAsExpression(node) {
        const inner = node.expression;
        const isDoubleCast =
          inner.type === 'TSAsExpression' &&
          inner.typeAnnotation.type === 'TSUnknownKeyword';
        if (!isDoubleCast) return;

        const { start, end } = node.loc;
        const hasComment = context.sourceCode
          .getAllComments()
          .some(
            (c) =>
              c.loc.end.line >= start.line - 1 && c.loc.start.line <= end.line
          );
        if (!hasComment) {
          context.report({ node, messageId: 'missing' });
        }
      }
    };
  }
};

export default {
  rules: {
    architecture,
    'disable-description': disableDescription,
    'todo-ticket': todoTicket,
    'unknown-cast-reason': unknownCastReason
  }
};
