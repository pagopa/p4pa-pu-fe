import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
import plugin from './eslint.local-rules.mjs';

RuleTester.describe = describe;
RuleTester.it = it;

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src');
const at = (relativePath) => path.join(SRC, relativePath);

const tester = new RuleTester({
  languageOptions: { parser: tseslint.parser }
});

tester.run('p4pa/architecture', plugin.rules.architecture, {
  valid: [
    {
      code: "import x from '../../api/foo';",
      filename: at('routes/A/index.tsx')
    },
    { code: "import x from '../utils/foo';", filename: at('api/foo.ts') },
    { code: "import x from '@extra/index';", filename: at('routes/index.tsx') },
    {
      code: "import type { Api } from '@generated/core/client';",
      filename: at('components/X.tsx')
    },
    {
      code: "import x from '@generated/core/client';",
      filename: at('api/foo/index.ts')
    },
    // same feature folder and route registry are allowed
    {
      code: "import x from '../Other/y';",
      filename: at('routes/A/B/index.tsx')
    },
    {
      code: "import x from './A/index';",
      filename: at('routes/organizations.tsx')
    },
    {
      code: "import x from '../../routes';",
      filename: at('routes/A/index.tsx')
    },
    // extra packages mirror the core layout and may use the core surface
    {
      code: "import x from '@core/utils/formatters';",
      filename: at('extra/pkg/src/pages/A/index.tsx')
    },
    {
      code: "import x from '@extra/pkg/src/api/foo';",
      filename: at('extra/pkg/src/pages/A/index.tsx')
    },
    {
      code: "import { Api } from '@generated/send/client';",
      filename: at('extra/pkg/src/api/index.tsx')
    },
    {
      code: "import x from './src/pages/A';",
      filename: at('extra/pkg/routes.tsx')
    }
  ],
  invalid: [
    {
      code: "import { PageRoutes } from '../../routes';",
      filename: at('components/Sidebar/Sidebar.tsx'),
      errors: [{ messageId: 'layer' }]
    },
    {
      code: "import x from '@core/hooks/useX';",
      filename: at('api/foo/index.ts'),
      errors: [{ messageId: 'layer' }]
    },
    {
      code: "import x from '../api/foo';",
      filename: at('utils/loaders.ts'),
      errors: [{ messageId: 'layer' }]
    },
    {
      code: "import x from '../B/y';",
      filename: at('routes/A/index.tsx'),
      errors: [{ messageId: 'crossRoute' }]
    },
    {
      code: "import x from '@extra/p4pa-send-fe/routes';",
      filename: at('routes/index.tsx'),
      errors: [{ messageId: 'extraSeam' }]
    },
    {
      code: "import { Api } from '@generated/core/client';",
      filename: at('components/X.tsx'),
      errors: [{ messageId: 'generatedClient' }]
    },
    {
      code: "import x from '../pages/A/y';",
      filename: at('extra/pkg/src/hooks/useX.tsx'),
      errors: [{ messageId: 'layer' }]
    },
    {
      code: "import x from '../B/y';",
      filename: at('extra/pkg/src/pages/A/index.tsx'),
      errors: [{ messageId: 'crossRoute' }]
    },
    {
      code: "import { Api } from '@generated/send/client';",
      filename: at('extra/pkg/src/hooks/useX.tsx'),
      errors: [{ messageId: 'generatedClient' }]
    }
  ]
});

tester.run('p4pa/disable-description', plugin.rules['disable-description'], {
  valid: [
    { code: '// eslint-disable-next-line no-console -- reason\nfoo();' },
    { code: '/* eslint-enable */' }
  ],
  invalid: [
    {
      code: '// eslint-disable-next-line no-console\nfoo();',
      errors: [{ messageId: 'missing' }]
    },
    {
      code: '/* eslint-disable-next-line */\nfoo();',
      errors: [{ messageId: 'missing' }]
    }
  ]
});

tester.run('p4pa/todo-ticket', plugin.rules['todo-ticket'], {
  valid: [{ code: '// TODO(P4ADEV-1234): remove' }, { code: '// nothing' }],
  invalid: [{ code: '// TODO remove', errors: [{ messageId: 'missing' }] }]
});

tester.run('p4pa/unknown-cast-reason', plugin.rules['unknown-cast-reason'], {
  valid: [
    { code: 'const a = b as Foo;' },
    { code: '// spec marks field optional\nconst a = b as unknown as Foo;' },
    { code: 'const a = b as unknown as Foo; // spec gap' }
  ],
  invalid: [
    {
      code: 'const a = b as unknown as Foo;',
      errors: [{ messageId: 'missing' }]
    }
  ]
});
