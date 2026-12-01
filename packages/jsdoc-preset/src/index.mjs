import { normalizeExtraPluginRegistry } from "@hia-doc/jsdoc-extra-plugin-registry";
import { getHiaJsdocPluginPath } from "@hia-doc/jsdoc-plugin-hia-bridge";
import {
  HIA_JSDOC_UMBRELLA_CONTRACT,
  HIA_JSDOC_UMBRELLA_CONTRACT_VERSION,
  createHiaJsdocPortalUiLocaleBridge,
  createHiaJsdocVersionSummary,
  normalizeHiaJsdocMode
} from "@hia-doc/jsdoc-spec";
import { createHiaJsdocThemeBridge } from "@hia-doc/jsdoc-theme-bridge";

/**
 * Creates a JSDoc configuration that wires the HIA plugin, HIA theme, integration output, and extra plugins.
 *
 * @param {object} [options] <lang><zh-CN>HIA JSDoc preset配置覆盖项，可显式提供hia.siteNavigation与hia.uiLocale，省略时保留原结构。</zh-CN><en>Preset overrides including explicit hia.siteNavigation and hia.uiLocale, retaining the original structure when omitted.</en></lang>
 * @returns {object} <lang><zh-CN>可直接写入 JSDoc config file 的配置对象。</zh-CN><en>A configuration object that can be written directly to a JSDoc config file.</en></lang>
 * @throws {TypeError} <lang><zh-CN>当 mode 不是已支持的 HIA JSDoc 模式时抛出。</zh-CN><en>Thrown when mode is not a supported HIA JSDoc mode.</en></lang>
 * @lang zh-CN 创建串接 HIA 插件、HIA 主题、integration 输出和额外插件的 JSDoc 配置。
 * @lang en Creates a JSDoc configuration that wires the HIA plugin, HIA theme, integration output, and extra plugins.
 */
export function createHiaJsdocConfig(options = {}) {
  const mode = normalizeHiaJsdocMode(options.mode ?? "both");
  const destination = options.destination ?? "docs/api";
  const integrationOutputFile = options.integrationOutputFile ?? `${destination.replaceAll("\\", "/").replace(/\/$/, "")}/hia-integration.json`;
  const extraPlugins = normalizeExtraPluginRegistry(options.extraPlugins ?? {});
  const themeEnabled = options.theme?.enabled ?? mode !== "hiaIntegration";
  const integrationEnabled = options.integration?.enabled ?? mode !== "standalone";
  // <lang><zh-CN>独立地图仅接受固定文件名的显式开关；省略时旧配置保持原字节结构。</zh-CN><en>The standalone map accepts only an explicit fixed-file switch; omission preserves the legacy config shape.</en></lang>
  const docSourceMap = options.hia?.docSourceMap;
  assertDocSourceMapOption(docSourceMap);
  // <lang><zh-CN>themeBridge 是 template/catalog owner 的唯一 descriptor；preset 不复制 JTH 皮肤。</zh-CN><en>ThemeBridge is the sole template/catalog-owner descriptor; the preset does not copy JTH skins.</en></lang>
  const themeBridge = createHiaJsdocThemeBridge({
    ...(options.theme ?? {}),
    skin: options.hia?.theme?.skin,
    scheme: options.hia?.theme?.scheme,
    presentation: options.hia?.presentation
  });
  // <lang><zh-CN>Portal bridge 只声明 owner adoption metadata；完整 catalog/runtime/report 仍由 Portal owner 实现。</zh-CN><en>The Portal bridge declares owner-adoption metadata only; the complete catalog, runtime, and report remain implemented by the Portal owner.</en></lang>
  const portalUiLocaleBridge = createHiaJsdocPortalUiLocaleBridge();

  const config = {
    plugins: [
      ...extraPlugins.before.map((plugin) => plugin.module),
      getHiaJsdocPluginPath(options.plugin),
      ...extraPlugins.after.map((plugin) => plugin.module)
    ],
    source: {
      include: options.source?.include ?? ["src"],
      includePattern: options.source?.includePattern ?? ".+\\.js(doc|x)?$",
      excludePattern: options.source?.excludePattern ?? "(^|[/\\\\])_"
    },
    opts: {
      destination,
      recurse: options.recurse ?? true,
      hia: {
        mode: mode === "both" ? "standalone" : mode,
        // <lang><zh-CN>只透传显式站点选择，普通配置保持原结构；主题owner在写出前校验契约和界面语言。</zh-CN><en>Forward explicit site selections only, retaining ordinary config structure; the theme owner validates contract and UI locale before writes.</en></lang>
        ...(options.hia?.siteNavigation === undefined ? {} : { siteNavigation: options.hia.siteNavigation }),
        ...(options.hia?.uiLocale === undefined ? {} : { uiLocale: options.hia.uiLocale }),
        source: {
          basePath: options.hia?.source?.basePath ?? ".",
          mode: options.hia?.source?.mode ?? "all",
          link: {
            enabled: options.hia?.source?.link?.enabled ?? true,
            rootUrl: options.hia?.source?.link?.rootUrl ?? "",
            openMode: options.hia?.source?.link?.openMode ?? "same-tab"
          },
          preview: {
            enabled: options.hia?.source?.preview?.enabled ?? true,
            defaultExpanded: options.hia?.source?.preview?.defaultExpanded ?? false
          },
          references: {
            enabled: options.hia?.source?.references?.enabled ?? true,
            defaultExpanded: options.hia?.source?.references?.defaultExpanded ?? false
          }
        },
        i18n: {
          enabled: options.hia?.i18n?.enabled ?? false,
          defaultLocale: options.hia?.i18n?.defaultLocale ?? "en",
          fallbackLocale: options.hia?.i18n?.fallbackLocale ?? "en",
          locales: options.hia?.i18n?.locales ?? ["en"],
          mode: options.hia?.i18n?.mode ?? "runtimeSwitch",
          resources: options.hia?.i18n?.resources ?? []
        },
        presentation: {
          pageMode: options.hia?.presentation?.pageMode ?? "multi-page",
          sourceMode: options.hia?.presentation?.sourceMode ?? "fetch"
        },
        theme: {
          skin: options.hia?.theme?.skin ?? "classic",
          scheme: options.hia?.theme?.scheme ?? "system",
          collapse: {
            docletsDefaultExpanded: options.hia?.theme?.collapse?.docletsDefaultExpanded ?? true,
            sectionsDefaultExpanded: options.hia?.theme?.collapse?.sectionsDefaultExpanded ?? true,
            metadataDefaultExpanded: options.hia?.theme?.collapse?.metadataDefaultExpanded ?? true
          },
          languageControls: {
            mode: options.hia?.theme?.languageControls?.mode ?? "auto",
            dropdownThreshold: options.hia?.theme?.languageControls?.dropdownThreshold ?? 4
          },
          code: {
            controls: options.hia?.theme?.code?.controls ?? true,
            fontFamily: options.hia?.theme?.code?.fontFamily ?? "sarasa",
            fontSize: options.hia?.theme?.code?.fontSize ?? 12,
            lineHeight: options.hia?.theme?.code?.lineHeight ?? 1.55,
            tabSize: options.hia?.theme?.code?.tabSize ?? 2,
            wrap: options.hia?.theme?.code?.wrap ?? false
          }
        },
        integration: {
          enabled: integrationEnabled,
          outputFile: integrationOutputFile,
          ...(options.hia?.integration?.contractVersion === undefined ? {} : { contractVersion: options.hia.integration.contractVersion })
        },
        ...(docSourceMap === undefined ? {} : { docSourceMap: { enabled: docSourceMap.enabled } }),
        umbrella: {
          contract: HIA_JSDOC_UMBRELLA_CONTRACT,
          contractVersion: HIA_JSDOC_UMBRELLA_CONTRACT_VERSION,
          versions: createHiaJsdocVersionSummary(),
          themeBridge,
          portalUiLocaleBridge,
          extraPluginDiagnostics: extraPlugins.diagnostics
        }
      }
    }
  };

  if (themeEnabled) {
    config.opts.template = themeBridge.template;
  }

  // <lang><zh-CN>baseConfig 按既有优先级后覆盖，最终有效值仍必须符合封闭的布尔开关契约。</zh-CN><en>baseConfig retains its established later precedence, but the final effective value must still satisfy the closed boolean switch contract.</en></lang>
  const merged = mergeJsdocConfig(config, options.baseConfig ?? {});
  assertDocSourceMapOption(merged.opts?.hia?.docSourceMap);
  // <lang><zh-CN>后覆盖也必须精确选择版本，禁用集成时仍可使用异常读取。</zh-CN><en>Late overrides must select an exact version; disabled Integration may still opt into exception reading.</en></lang>
  const integrationVersion = merged.opts?.hia?.integration?.contractVersion;
  if (integrationVersion !== undefined && !["0.1.0", "0.2.0"].includes(integrationVersion)) {
    throw new TypeError("Unsupported JSDoc integration writer version.");
  }
  return merged;
}

/**
 * @lang zh-CN 验证独立地图只接受固定输出文件的布尔启用意图，不允许路径或其它后覆盖字段。
 * @lang en Validates that standalone maps accept only boolean intent for the fixed output, never a path or another later override field.
 * @param {unknown} value 直接或合并后的选项。 / Direct or merged option.
 * @returns {void} 合法时无返回值。 / No return value when valid.
 * @throws {TypeError} 选项不是封闭布尔对象。 / The option is not a closed boolean object.
 */
function assertDocSourceMapOption(value) {
  if (value !== undefined && (value === null || typeof value !== "object"
    || Array.isArray(value) || Object.keys(value).some((key) => key !== "enabled")
    || typeof value.enabled !== "boolean")) {
    throw new TypeError("hia.docSourceMap must contain only a boolean enabled field.");
  }
}

/**
 * Merges a generated HIA JSDoc preset with a user-supplied JSDoc config.
 *
 * @param {object} preset <lang><zh-CN>由 HIA preset 生成的基础配置。</zh-CN><en>The base configuration generated by the HIA preset.</en></lang>
 * @param {object} [userConfig] <lang><zh-CN>使用者提供的 JSDoc 配置覆盖项。</zh-CN><en>User-supplied JSDoc configuration overrides.</en></lang>
 * @returns {object} <lang><zh-CN>合并后的 JSDoc 配置；插件数组会去重，HIA 子配置会逐层合并。</zh-CN><en>The merged JSDoc config; plugin arrays are deduplicated and HIA sub-config is merged by section.</en></lang>
 * @lang zh-CN 将生成的 HIA JSDoc preset 与使用者提供的 JSDoc 配置合并。
 * @lang en Merges a generated HIA JSDoc preset with a user-supplied JSDoc config.
 */
export function mergeJsdocConfig(preset, userConfig = {}) {
  return {
    ...preset,
    ...userConfig,
    plugins: mergeUniqueArrays(preset.plugins ?? [], userConfig.plugins ?? []),
    source: {
      ...(preset.source ?? {}),
      ...(userConfig.source ?? {})
    },
    opts: {
      ...(preset.opts ?? {}),
      ...(userConfig.opts ?? {}),
      hia: {
        ...(preset.opts?.hia ?? {}),
        ...(userConfig.opts?.hia ?? {}),
        source: {
          ...(preset.opts?.hia?.source ?? {}),
          ...(userConfig.opts?.hia?.source ?? {})
        },
        i18n: {
          ...(preset.opts?.hia?.i18n ?? {}),
          ...(userConfig.opts?.hia?.i18n ?? {})
        },
        presentation: {
          ...(preset.opts?.hia?.presentation ?? {}),
          ...(userConfig.opts?.hia?.presentation ?? {})
        },
        theme: {
          ...(preset.opts?.hia?.theme ?? {}),
          ...(userConfig.opts?.hia?.theme ?? {})
        },
        integration: {
          ...(preset.opts?.hia?.integration ?? {}),
          ...(userConfig.opts?.hia?.integration ?? {})
        },
        umbrella: {
          ...(preset.opts?.hia?.umbrella ?? {}),
          ...(userConfig.opts?.hia?.umbrella ?? {})
        }
      }
    }
  };
}

function mergeUniqueArrays(left, right) {
  return [...new Set([...left, ...right])];
}
