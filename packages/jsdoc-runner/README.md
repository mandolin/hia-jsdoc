# JSDoc Runner

## Host navigation forwarding

Set `options.hia.siteNavigation` and an explicit `options.hia.uiLocale` (`en`
or `zh-CN`) in the versioned project configuration. The preset forwards these
values to `opts.hia` in the actual JSDoc configuration. The selected template
must support the shared site-chrome entry and its optional renderer peer.
Navigation data follows `documentation-site-navigation@0.1.0-draft` and carries
public website targets independently of source disclosure authority.

中文说明。运行器/preset只透传明确提供的站点与界面语言选项，未提供时保持原配置结构。模板在写出页面前验证导航、语言与依赖。普通JSDoc CLI也可以在真实JSDoc配置的`opts.hia`下使用同名字段。

## Supported runtime

Current source supports Node.js `^22.23.4 || ^24.22.1`. Release checks use
Node.js 22.23.4 and 24.22.1 on Windows and Ubuntu; actual package qualification
and npm availability remain separate. The repository default is Node.js 24.22.1.

中文：当前源码运行范围为上述两条已确认版本线，CI/安装验收与实际npm发布分别核对。


Runs JSDoc in standalone and HIA integration modes.

## Versioned project configuration

New project configurations use `schemaVersion: "1.0.0"`. Only `schemaVersion`
and a nonempty `inputs` array are required. Each input requires `path`;
omitted `kind` becomes `javascript-module` for a case-insensitive `.mjs` suffix,
otherwise `javascript-source`. Omitted `workspaceRoot` is `.` relative to the
config file; omitted `outputDirectory` is `dist/hia-jsdoc` relative to that root.
Paths must remain relative without parent traversal. Explicit `null` is invalid
for these current fields and `profileIds`.

```json
{"schemaVersion":"1.0.0","inputs":[{"path":"src"}]}
```

| API | Behavior |
| --- | --- |
| `loadHiaJsdocConfig(path, {cwd?})` | Reads JSON, dispatches its exact identity, returns a normalized runtime request. Does not write outputs or execute plugins. |
| `readHiaJsdocConfig(value)` | Validates exact current/legacy identity and existing runtime semantics, returns the **same object** without changing versions or filling defaults. |
| `migrateHiaJsdocConfig(value)` | Explicitly creates a detached current JSON configuration, preserves representable extensions/omissions, updates an existing `$schema`, then rechecks current rules. Does not write files. |
| `getHiaJsdocConfigSchema(version = "1.0.0")` | Selects only `1.0.0` or exact `0.1.0-draft`; unknown versions throw `TypeError`. |

Schema constants `HIA_JSDOC_CONFIG_JSON_SCHEMA`, `HIA_JSDOC_CONFIG_SCHEMA_ID` and
`HIA_JSDOC_CONFIG_SCHEMA_VERSION` describe the current version. The corresponding
`HIA_JSDOC_LEGACY_CONFIG_*` constants preserve the historical schema/ID/version.
Both JSON resources are shipped through public package subpaths:

```js
import {migrateHiaJsdocConfig} from "@hia-doc/jsdoc-runner";
import schema from "@hia-doc/jsdoc-runner/schemas/hia-jsdoc-config-1.0.0.schema.json" with {type: "json"};
const oldConfig = {schemaVersion: "0.1.0-draft", inputs: [{path: "src"}]};
const currentConfig = migrateHiaJsdocConfig(oldConfig);
// oldConfig remains unchanged; persist currentConfig explicitly if desired.
```

The matching historical subpath ends in `hia-jsdoc-config-0.1.0-draft.schema.json`.
`$id` is a stable identifier, not a promise that its URL currently serves a file.
Schema `default` annotations do not mutate input. The historical schema is
unchanged: it still requires both directories and `kind`, while its historical
loader already accepted their omission and certain null defaults. Exact legacy
reading preserves that behavior; it is **not** a historical schema conformance
claim. Migration rejects old nulls that current rules cannot represent without
coercion. Resolve those explicitly before migrating.

Unknown/mismatched identities, invalid types/paths, unknown closed fields and
unrepresentable migration values throw fixed `TypeError` messages. Migration
rejects cycles, functions, undefined, non-finite numbers, accessors, special
objects and sparse arrays instead of silently losing data. Open JSON extensions
are preserved. Filesystem and plugin execution safety still require the project
runner's execution-time checks; reading is not execution permission.

中文：当前配置1.0.0与旧0.1.0-draft分别精确读取；旧schema原样分发，默认只在运行请求中填充。显式迁移返回独立对象，保留可表示扩展，不能无损迁移时明确拒绝；不自动写盘或执行插件。

`runHiaJsdoc()` writes a generated config file and invokes the real JSDoc CLI from the installed `jsdoc` package.

`runHiaJsdocProject()` wraps the same JSDoc execution in a `documentation-producer-result` contract for HIA project builds.

New project results use contract version `1.0.0`, matching the current
`@hia-doc/plugin-sdk` reader. Existing saved `0.1.0-draft` results remain unchanged
and require an exact compatible reader. Protocol adoption alone does not infer
package or other wire versions; current package identity is independently 1.0.0.
If execution produces no artifacts, the result is `failed` with
`HIA_JSDOC_OUTPUT_EMPTY`; a zero CLI exit code alone cannot establish success.

中文：新运行结果采用已确认的1.0.0协议；不换号迁移历史结果，也不改变其它工件身份或宣布npm可用。

## Project input and output boundaries

Project options enforce their declared string, boolean and object types. Omission
selects defaults; an explicit `null` does not substitute for a valid option.
Profile identifiers must be unique. Existing open configuration extensions and
non-output `baseConfig` precedence remain supported.

The project wrapper validates the **effective merged configuration before any
output creation or stale-map cleanup**, in every mode. `opts.destination` must
resolve to the requested `outputDirectory`; enabled integration must write its
fixed `hia-integration.json` there. Other-build or outside destinations are
rejected. Equivalent paths are accepted when mapping is disabled; the existing
stricter enabled-map pairing rules remain in effect. Disabled integration does
not interpret its unused output path.

Public producer results and CLI failures omit raw JSDoc output, private argument
values, configuration excerpts and local filesystem errors. Config loading
reports fixed `SyntaxError`/read errors; the trusted low-level `runHiaJsdoc()`
interface retains raw `stdout`/`stderr` for local debugging. Generated configs
are local runtime state. These checks do not sandbox trusted plugins or the
low-level execution API.

中文：项目入口按已有schema类型拒绝无效显式值与重复标识符，所有模式写盘前核最终合并输出。公开失败不回显私有原文；受信低层接口仍保留本地调试输出，第三方插件执行不是沙箱。

The runner validates the closed page/source/scheme selections, inventories `documentation-presentation-profile.json` and
`hia-page-map.json`, and leaves page partitioning, source assets, reader behavior and skin implementation to
`@mandolin/jsdoc-theme-hia`.

For JavaScript documentation source mapping, set `options.hia.docSourceMap.enabled` to `true` in the project config.
The runner requests the fixed `hia-doc-source-map.json` output next to `hia-integration.json` and adds a
`doc-source-map@1.1.0` producer artifact only when the same-build files pass closed structure, privacy, path and
symbol-reference validation. Invalid, missing or failed-build maps receive a public-safe diagnostic and are removed
from the output directory. With the option omitted or false, a prior map in a reused directory is cleared.

The current theme bridge declares documentation-presentation-profile 1.0.0. Artifact inventory reads the generated contract/version and requires an admitted exact identity paired with that bridge. Unreadable, unsupported or mismatched identities produce HIA_JSDOC_PRESENTATION_ARTIFACT_INVALID without a presentation entry; independent artifacts can remain in a partial producer result. This check does not validate the complete profile or authorize source disclosure. No new runtime dependency on the main monorepo is introduced.

## Complete export and CLI inventory

Runtime constants: `HIA_JSDOC_RUNNER_VERSION`, `HIA_JSDOC_INPUT_KINDS`,
`HIA_JSDOC_OUTPUT_KINDS`. Current-schema constants:
`HIA_JSDOC_CONFIG_JSON_SCHEMA`, `HIA_JSDOC_CONFIG_SCHEMA_ID`,
`HIA_JSDOC_CONFIG_SCHEMA_VERSION`. Exact legacy constants:
`HIA_JSDOC_LEGACY_CONFIG_JSON_SCHEMA`, `HIA_JSDOC_LEGACY_CONFIG_SCHEMA_ID`,
`HIA_JSDOC_LEGACY_CONFIG_SCHEMA_VERSION`.

Reading APIs: `getHiaJsdocConfigSchema`, `readHiaJsdocConfig`,
`migrateHiaJsdocConfig`, `loadHiaJsdocConfig`, as specified above.

| Execution export | Behavior |
| --- | --- |
| `writeHiaJsdocConfig` | `(filePath, options = {})` creates parent directories and writes generated JSON; returns absolute path and config. Relative file paths use options.cwd or process cwd. |
| `runHiaJsdoc` | `(options = {})` writes config (default hia-jsdoc.conf.json) and synchronously invokes installed JSDoc with shell disabled. Returns ok/status/stdout/stderr/configPath/config; raw process output is trusted local debugging data. |
| `runHiaJsdocProject` | `(request, context = {})` validates absolute workspace/output and relative inputs, creates output and runtime config, invokes JSDoc, inventories artifacts, optionally writes result manifest; returns the versioned result. No incremental/watch execution is promised. |

The hia-jsdoc bin accepts --config/-c, --out-dir/-o, --workspace-root,
--include-pattern, --mode, --version/-v and --help/-h plus explicit input paths.
With --config it reads strict JSON; output/pattern/mode flags override that
request. Workspace-root only constructs requests without --config. No inputs or
invalid args/config fail with exit 1 and a fixed message. Help/version exit 0;
only success exits 0 after a build, partial/failed exit 1. This loader does not
execute CommonJS config even though upstream JSDoc supports that format.

Project defaults: both, JavaScript .mjs/.cjs/.js/.jsx pattern, recurse true,
writeResultManifest true, sourcesContentPolicy none, profileIds [jsdoc].
Requested source paths are relative to workspace; project output must be a
nonroot contained directory. Repeated build output is not a full clean mirror.

**Errors:** reading/TypeError boundaries are documented above. Execution can
return failed or partial; trusted callbacks and filesystem/config writes can
also throw local exceptions. Low-level raw errors/output must not be published.
The project boundary is stricter than writeHiaJsdocConfig/runHiaJsdoc, which are
trusted local low-level tools rather than contained or sandboxed APIs.

**Side effects:** execution APIs write files/run JSDoc and project runs may clear
a fixed stale map; reading/schema selection/migration do not. Output inventory
pairs wire identity and same-build maps but does not establish complete profile
semantics, source consent or final site deployment.

中文：十六个根导出另加两个Schema JSON、一个独立draft证据JSON与CLI均为公开面；读/迁移不执行，低层写/运行接口有本地副作用，项目入口另有边界但不是插件沙箱。

## Configuration derivation evidence

The explicit JSON subpath
`@hia-doc/jsdoc-runner/evidence/hia-jsdoc-config-1.0.0.derivation-evidence-0.1.0-draft.json`
ships an `artifact-derivation-evidence@0.1.0-draft` record using
`plain-data-initialization@0.1.0-draft`. Config schema 1.0.0 and the independent
evidence draft have separate versions. Input paths (`src/schema.mjs` and
`src/schema-legacy.mjs`) and output paths are relative to this package root.

The record describes actual finite-data JSON production. Consumers should verify
the installed source/output bytes, replay the rule with the explicit SDK draft
entry and apply their independent source policy. Package tests verify identities
and resource byte digests. Full module runtime and producer authenticity remain
separate verification dimensions.

Maintainers generate a fresh package-root record using the core workspace's
`pnpm run json-resource:jsdoc-config:build` command. Its reported output contains
`package/evidence/` with this file. Copy the reviewed record into this package
after source changes, then run package checks and the independent core audit.

中文说明。此侧车使用独立0.1.0-draft证据与初始化规则，实际源和输出路径都相对
安装后的包根。资源摘要、SDK重放、独立源码核验及主体信任分别管理。它记录有限
数据生产，主模块完整运行状态另验；源变化后应重新生成并核验侧车。

## Package candidate and migration

Current source package identity is 1.0.0, with exact matching first-party runtime dependencies and public access metadata. See the shipped [migration guide](MIGRATION.md). Actual npm publication is verified separately; do not assume an unpublished registry version is available.

中文：当前包为1.0.0源码候选，永久依赖与版本元数据协调；实际发布另验，旧wire不改号。

## Pure metadata

```js
import { HIA_JSDOC_RUNNER_VERSION, HIA_JSDOC_INPUT_KINDS, HIA_JSDOC_OUTPUT_KINDS } from "@hia-doc/jsdoc-runner/metadata";
```

This entry exposes the runner version and frozen input/output kind arrays from the same definitions used by the root API. It contains pure data definitions, with no runner execution dependencies.

中文说明。metadata子入口提供版本及冻结的输入/输出种类，根入口与该入口引用同一定义。执行构建继续使用原运行API。

## Command reference

中文。以下为当前1.0.0源码候选的完整选项。请在安装项目的npm脚本调用，或用 `npm exec --offline -- hia-jsdoc --help` 选择本地bin。`--help/-h` 退出0，`--version/-v` 输出运行器版本，构建仅success退出0，partial/failed和参数/配置错误退出1。错误使用固定消息，工件和JSDoc运行配置会写入输出目录，旧输出目录可能保留其它文件。

English. These are the complete options for the 1.0.0 source candidate. Invoke through the installed project's npm script or select its local binary with `npm exec --offline -- hia-jsdoc --help`. Help exits 0; version prints the runner version. Only successful builds exit 0; partial/failed builds and argument/config errors exit 1. Errors use controlled messages. Artifacts and runtime JSDoc config are written, and reused output directories may retain other files.

| Option | 中文 | English |
| --- | --- | --- |
| `--config/-c <file>` | 调用目录下的严格JSON配置 | Strict JSON config resolved from cwd |
| `--workspace-root <dir>` | 仅直接模式，相对调用目录，默认`.` | Direct mode only, cwd-relative, default `.` |
| `--out-dir/-o <dir>` | 两模式覆盖输出，相对有效工作区 | Output override in both modes, relative to effective workspace |
| `--include-pattern <regex>` | 两模式覆盖文件名正则，默认覆盖mjs/cjs/js/jsx | Filename regex override in both modes, default includes mjs/cjs/js/jsx |
| `--mode <mode>` | standalone、hiaIntegration、both，默认both | standalone, hiaIntegration, or both; default both |
| `--help/-h` | 根帮助，退出0 | Root help, exit 0 |
| `--version/-v` | 运行器实现版本 | Runner implementation version |
| 位置输入 / positional inputs | 无配置时必填，相对工作区 | Required without config, relative to workspace |

### Config and direct modes

中文。配置路径相对调用目录，配置workspaceRoot相对配置目录，outputDirectory相对工作区。配置模式忽略位置输入和workspace-root；out-dir、mode和include-pattern在读取后覆盖。直接模式默认输出dist/hia-jsdoc。配置/直接模式最终均须通过运行器路径与输入校验。

English. Resolve config from cwd, its workspaceRoot from the config directory, and outputDirectory from the workspace. Config mode ignores positional inputs and workspace-root; out-dir, mode, and include-pattern override after loading. Direct mode defaults to dist/hia-jsdoc. Both modes undergo final runner path/input validation.

中文。mode选择集成与HIA主题规则。hiaIntegration关闭HIA主题时，上游JSDoc默认模板仍可能写出HTML，请按实际工件清单检查输出。

English. Mode selects integration and HIA-theme rules. With the HIA theme disabled in hiaIntegration mode, upstream JSDoc's default template may still write HTML. Inspect the actual artifact inventory.

保存以下内容为项目根的 `hia-jsdoc.config.json`，并准备本项目允许读取的sample.js。Save this as `hia-jsdoc.config.json` at the project root and prepare an authorized sample.js.

```json
{"schemaVersion":"1.0.0","workspaceRoot":".","outputDirectory":"dist/hia-jsdoc","inputs":[{"kind":"javascript-source","path":"sample.js"}],"options":{"mode":"both"}}
```

```sh
npm exec --offline -- hia-jsdoc --config hia-jsdoc.config.json
npm exec --offline -- hia-jsdoc --workspace-root . --mode hiaIntegration --out-dir dist/jsdoc-direct sample.js
```

### Installation and version routing

中文。运行器依赖JSDoc和preset，但插件与主题是另外的安装前置。默认插件路径为工作区的 `node_modules/@mandolin/jsdoc-plugin-hia-sys/src/index.cjs`，默认主题为 `node_modules/@mandolin/jsdoc-theme-hia`。本页候选要求配套的 `@hia-doc/jsdoc-runner`、`@mandolin/jsdoc-plugin-hia-sys`、`@mandolin/jsdoc-theme-hia` 1.0.0及内部依赖。它们是受信可执行插件/模板，安装前须批准这些本地包。自定义布局可用options.plugin.pluginPath和options.theme.template显式配置受信路径。

English. The runner depends on JSDoc and the preset, while the plugin and theme are separate installation prerequisites. Defaults use workspace paths `node_modules/@mandolin/jsdoc-plugin-hia-sys/src/index.cjs` and `node_modules/@mandolin/jsdoc-theme-hia`. This candidate requires matching 1.0.0 runner/plugin/theme packages and internal dependencies. Approve these locally executable plugins/templates before installation. For a different layout, explicitly configure trusted options.plugin.pluginPath and options.theme.template paths.

中文。候选归档须连同配套依赖一起传入npm install，离线安装须另备第三方依赖缓存。走注册表时先分别用npm view核查这些版本再安装。用 `npm list @hia-doc/jsdoc-runner @mandolin/jsdoc-plugin-hia-sys @mandolin/jsdoc-theme-hia --depth=0` 核本地包，用 `hia-jsdoc --version` 核运行器版本。旧0.1.x配置教程按旧安装版本阅读，当前配置schemaVersion为1.0.0，各产物版本另按精确契约解释。

English. Install candidate archives together with matching dependencies; offline installs also need a prepared third-party cache. For registry installs, verify each target with npm view before installation. Check local packages with `npm list @hia-doc/jsdoc-runner @mandolin/jsdoc-plugin-hia-sys @mandolin/jsdoc-theme-hia --depth=0` and the runner with `hia-jsdoc --version`. Read older 0.1.x tutorials against their installed versions. Current config schemaVersion is 1.0.0, while artifacts retain independent exact contract versions.

## Generated command documentation and help

中文。`hia-jsdoc --help`和`-h`由同一字段级双语描述生成80/120列纯文本，七开关及位置输入同时投影为标准HiaDocument。真实宽终端使用120列，重定向和其余终端使用80列。Node严格解析先于帮助，未知开关/缺值返回固定stderr/1；合法参数带help时跳过业务配置读取与执行。重复带值选项取最后一个值，`--`后全部作为位置输入。

English. `hia-jsdoc --help` and `-h` render 80/120-column plain text from the same field-level bilingual description that produces a standard HiaDocument for seven switches and positional inputs. Wide terminals use 120 columns; redirected output and other terminals use 80. Strict Node argument parsing precedes help, so unknown switches and missing values produce fixed stderr/1. Valid arguments with help skip business config loading and execution. Repeated value options use the last value, and all tokens after `--` are positional inputs.

中文。配置模式只接受非空out-dir/include-pattern/mode覆盖，空字符串保留配置。直接模式空输出指向工作区根并受既有输出边界拒绝；空mode与include-pattern由运行器拒绝。运行真实JSDoc并执行所选受信插件/模板，写运行配置及文档，失败可能保留部分输出，原输出目录中的旧文件可能继续存在。

English. Config mode applies only nonempty out-dir/include-pattern/mode overrides; empty strings retain configured values. In direct mode an empty output selects the workspace root and is rejected by the existing output boundary, while empty mode and include-pattern values are rejected by the runner. Builds invoke actual JSDoc and execute selected trusted plugins/templates, writing runtime configuration and documentation. Failures may leave partial output, and older files in reused output directories may remain.

The `src/command-documentation/` package directory ships `description.json`, `observations.json`, `document.hia.json`, `command.schema.json`, `document.schema.json`, `help.mjs` and `generation.json`. Maintainers run `npm run commands:check` for offline source/declaration/schema freshness checks and `npm run commands:build -- --core-module <core-entry>` to regenerate through an explicitly selected compatible core. Provenance records actual parser-call lines with unknown column units/end boundaries and SHA-256 digests of original package-relative source bytes. Digest-bound sources and assets use repository-scoped LF attributes.

中文。七份资产在运行器包内分发，正常CLI只加载静态帮助。开发期重新生成显式选择core，日常离线门禁独立核真实parseArgs声明、原字节来源、schema和输出组。来源锚点仅到真实解析调用行，列单位及终点未知；限定LF属性保证跨平台摘要一致。

## Opt in to Integration 0.2.0

Set `options.hia.integration.contractVersion` in a project request or HIA JSDoc JSON configuration. Use a compatible plugin and theme. The runner verifies the exact produced Integration version before recording it and can pair it with a documentation source map at `1.1.0`. With no version option, the producer still asks for `0.1.0`.

在项目请求或 HIA JSDoc 配置的 `options.hia.integration.contractVersion` 中填写 `"0.2.0"` 即可显式采用。旧工件继续可读，完整异常需以原注释重建。
