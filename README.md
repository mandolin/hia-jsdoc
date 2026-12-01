# HIA JSDoc

## Supported runtime

Current source supports Node.js `^22.23.4 || ^24.22.1`. Release checks use
Node.js 22.23.4 and 24.22.1 on Windows and Ubuntu; actual package qualification
and npm availability remain separate. The repository default is Node.js 24.22.1.

中文：当前源码运行范围为上述两条已确认版本线，CI/安装验收与实际npm发布分别核对。

For contributor regression tests, place `hia-jsdoc`, `jsdoc-plugin-hia-sys`,
and `jsdoc-theme-hia` side by side. CI pins both sibling owners in
`.github/workflows/ci.yml` and installs the plugin owner's lock so its JSDoc peer
is visible from the plugin module. Standalone users install the published plugin and
theme through their project configuration. The test checkout does not replace
consumer package installation checks.

中文：贡献者回归使用上述三个相邻仓库，CI精确固定两个owner提交并按插件owner锁安装其JSDoc peer；普通用户按项目配置安装插件和主题，源码联调不代替安装消费验收。


HIA JSDoc is the JavaScript and JSDoc documentation umbrella workspace for HIA.

This repository provides a preset, runner and bridge layer around JSDoc, `@mandolin/jsdoc-plugin-hia-sys`, `@mandolin/jsdoc-theme-hia`, user JSDoc plugins and HIA integration output.

## Standalone CLI

The eight HIA JSDoc packages and the native plugin and theme were published at
`1.0.0`. In an npm project on Node.js `^22.23.4 || ^24.22.1`, install the
[HIA JSDoc runner](https://www.npmjs.com/package/@hia-doc/jsdoc-runner/v/1.0.0)
and pin the native plugin and theme explicitly if your project configures them directly:

```sh
npm install --save-dev --save-exact @hia-doc/jsdoc-runner@1.0.0
npm install --save-dev --save-exact @mandolin/jsdoc-plugin-hia-sys@1.0.0 @mandolin/jsdoc-theme-hia@1.0.0
```

Save the following as `hia-jsdoc.config.json` at the project root and supply
a documented JavaScript file at `src/index.js`:

```json
{
  "schemaVersion": "1.0.0",
  "inputs": [{ "path": "src/index.js" }],
  "options": { "mode": "both" }
}
```

```sh
npm exec --offline -- hia-jsdoc --config hia-jsdoc.config.json
```

This generates standalone JSDoc pages and HIA Integration JSON in `dist/hia-jsdoc`.
See the [migration guide](MIGRATION.md) for historical installations and configs.

中文：运行器、原生插件和主题已发布正式版。上例同时生成独立 JSDoc 网页和 HIA Integration JSON。
使用独立插件或主题配置时可明确固定对应的包版本，历史配置按迁移指南处理。

## Packages

See the [public package/API inventory](API.md) for root/subpath/bin, defaults,
errors, effects and source/i18n generation responsibilities.

- `@hia-doc/jsdoc-spec`: JSDoc usage, configuration and rule drafts for HIA.
- `@hia-doc/jsdoc-preset`: JSDoc config preset and merge helpers.
- `@hia-doc/jsdoc-runner`: Standalone and HIA integration runner.
- `@hia-doc/jsdoc-producer`: Documentation producer adapter for HIA project builds.
- `@hia-doc/jsdoc-plugin-hia-bridge`: Bridge for `@mandolin/jsdoc-plugin-hia-sys`.
- `@hia-doc/jsdoc-theme-bridge`: Bridge for `@mandolin/jsdoc-theme-hia`.
- `@hia-doc/jsdoc-extra-plugin-registry`: User plugin registry and diagnostics.
- `@hia-doc/jsdoc-doc-source-map`: JSDoc documentation source-map inputs.

## Status

The workspace provides:

- a JSDoc preset that composes published JPHS/JTH package paths;
- an extra plugin registry for before/after ordering diagnostics;
- a runner that writes a standard JSDoc config and calls the real JSDoc CLI;
- fixtures that emit multi-page JSDoc HTML, a neutral presentation profile, theme metadata and HIA Integration JSON.
- a project runner/producer surface that emits a `documentation-producer-result` manifest.
- a first-party self-doc smoke using canonical `@lang` tags.

It does not migrate or absorb the existing plugin and theme repositories.

Standalone HTML uses multi-page output and fetch-based source reading by default. The preset also exposes explicit
single-page compatibility and `embed`, `link` or `none` source modes under `opts.hia.presentation`. Skin implementation and
the skin catalog remain owned by `@mandolin/jsdoc-theme-hia`; the umbrella bridge carries only the selected skin/scheme and
the catalog projection reference.

## Configuration and artifact compatibility

New project configuration and umbrella metadata use `1.0.0`; exact historical
`0.1.0-draft` configuration remains readable without mutation. The runner ships
both schemas and an explicit lossless migration API. See the
[runner configuration reference](packages/jsdoc-runner/README.md#versioned-project-configuration).
Integration and page-map retain exact `0.1.0` compatibility profiles; source maps
remain `1.1.0`, while producer/presentation/UI-locale contracts remain `1.0.0`.
The published Portal UI-locale bridge declares capability `1.0.0`, matching
`@hia-doc/renderer-html`. The report owner's reader handles historical
`0.1.0-draft` reports under their original identity. See [profile guarantees](COMPATIBILITY.md).

中文：配置和 umbrella 元数据采用 1.0.0，历史读取保持对象身份，迁移需显式执行。
已发布的 Portal 界面语言桥接能力为 1.0.0，旧报告由所属读取器按原身份读取。

## Optional documentation source map

Set `options.hia.docSourceMap.enabled` to `true` in a project runner config to request a standalone
`hia-doc-source-map.json` beside `hia-integration.json`. The fixed sidecar uses `doc-source-map@1.1.0` and does not embed
source text. The default remains disabled. The runner inventories a map only after checking its structure, safe paths,
privacy policy and symbol references against the integration output from the same build. Unsupported or unverifiable
source positions remain without a precise range.

## Development

```sh
npm run build:fixtures
npm run check:fixtures
npm run release:gate
```

## Source checkout setup

The source workspace pins its packages and first-party runtime dependencies to 1.0.0. The root workspace stays private. Check out the sibling owners at owner-sources.json commits, run npm run prepare:owners, then npm ci. Preparation does not install, rewrite manifests/locks or publish; it checks origin/HEAD/package/archive SHA/SRI and writes only ignored .owner-packages. See [MIGRATION.md](MIGRATION.md). Candidate/registry and visual/deployment qualification remain separate.

中文：源码候选的永久身份/依赖已协调；开发先准备固定owner归档再冻结安装，公开消费者不需要这套开发准备。实际发布/站点验收另验。
