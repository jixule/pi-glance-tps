import { strict as assert } from "node:assert";
import { access, readFile } from "node:fs/promises";
import { TACH_THEMES } from "../../src/theme/themes.js";

const readme = await readFile("README.md", "utf8");
// README.md is bilingual: the Simplified Chinese page first, the English page below it.
const chineseReadme = readme;
const chinesePointer = await readFile("README.zh-CN.md", "utf8");
const manifest = JSON.parse(await readFile("package.json", "utf8")) as {
	description?: string;
	files?: string[];
	pi?: {
		extensions?: string[];
		image?: string;
		video?: string;
	};
};

const INPUT_SURFACE_IMAGE = "./assets/input-surface.png";
const SETTINGS_IMAGE = "./assets/settings.png";
const THEMES_GIF = "./assets/themes.gif";
const SURFACE_ACTIVITY_GIF = "./assets/surface-activity.gif";
const LIVE_SPEED_GIF = "./assets/live-speed.gif";
const GALLERY_GIF = "https://raw.githubusercontent.com/jixule/pi-glance-tps/main/assets/themes.gif";

function assertIncludes(document: string, fragment: string, message: string): void {
	assert.ok(document.includes(fragment), message);
}

assert.ok(readme.length < 9_500, "the bilingual README should remain a concise product page");
assert.ok(chinesePointer.length < 500, "the Chinese entry point should stay a short pointer");

assert.match(readme, /rounded editor/i, "the English README should describe the editor");
assertIncludes(readme, "README.zh-CN.md", "the English README should link to Simplified Chinese");
assertIncludes(chineseReadme, "圆角编辑器", "the Chinese README should describe the editor");
assertIncludes(chinesePointer, "README.md", "the Chinese entry point should link back to the bilingual README");

for (const document of [readme, chineseReadme]) {
	assert.ok(!document.includes("docs/adr"), "public READMEs must not link to ignored local ADRs");
	assertIncludes(document, "CONTEXT.md", "both READMEs should link to the maintained design reference");

	assertIncludes(document, "pi install npm:pi-glance-tps", "both READMEs should document npm installation");
	assertIncludes(document, "pi install npm:pi-glance-tps@0.1.1", "both READMEs should document pinned npm installation");
	assertIncludes(document, "pi update npm:pi-glance-tps", "both READMEs should document npm updates");
	assert.ok(!document.includes("尚未发布到 npm"), "the Chinese README should not call the package unpublished");
	assert.ok(!document.includes("not published to npm"), "the English README should not call the package unpublished");
	assert.ok(!document.includes("pi install git:") && !document.includes("pi update git:"), "both READMEs should use npm for installation and updates");
	assertIncludes(document, "/glance-tps", "both READMEs should name the only settings command");
	assertIncludes(document, INPUT_SURFACE_IMAGE, "both READMEs should show the input surface");
	assertIncludes(document, SETTINGS_IMAGE, "both READMEs should show the settings pane");
	assertIncludes(document, THEMES_GIF, "both READMEs should embed the animated theme preview");
	assertIncludes(document, SURFACE_ACTIVITY_GIF, "both READMEs should embed the animated input surface");
	assertIncludes(document, LIVE_SPEED_GIF, "both READMEs should embed the animated live speed preview");
	assert.ok(!document.includes(".mp4"), "the READMEs should not reference the retired MP4 preview");
	assert.ok(!document.includes("assets/demo.gif"), "the retired demo GIF must not return");
	assert.ok(!document.includes("github.com/badlogic/pi-mono"), "README links should use the current Pi repository");
}

assertIncludes(readme, "Nerd Font icons are enabled by default", "the English README should describe the default icons");
assertIncludes(chineseReadme, "默认使用 Nerd Font 图标", "the Chinese README should describe the default icons");
assert.match(readme, /select `Plain`.*Appearance.*Icons/, "the English README should explain how regular-font users can switch to plain icons");
assert.match(chineseReadme, /普通字体.*Appearance.*Icons.*`Plain`/, "the Chinese README should explain how regular-font users can switch to plain icons");


assert.equal(TACH_THEMES.length, 22, "the curated theme collection should remain complete");
assertIncludes(readme, "22 palettes", "the English README should state the palette count");
assertIncludes(chineseReadme, "22 套配色", "the Chinese README should state the palette count");
assertIncludes(readme, "Git · Cost · Live speed · Context · Tokens · Extensions · Model", "the English README should name the adaptive facts");
assertIncludes(chineseReadme, "Git · 费用 · 实时速度 · 上下文 · Tokens · 扩展状态 · 模型", "the Chinese README should name the adaptive facts");
assert.match(readme, /no telemetry/i, "the English README should state the privacy boundary");
assertIncludes(chineseReadme, "不收集遥测数据", "the Chinese README should state the privacy boundary");
assertIncludes(readme, "Pi 1.0.0+", "the English README should state the Pi floor");
assertIncludes(chineseReadme, "Pi 1.0.0+", "the Chinese README should state the Pi floor");
for (const document of [readme, chineseReadme]) {
	assertIncludes(document, "Extensions", "document the inline group setting");
}

assertIncludes(readme, "Node.js 22.19.0 or newer", "the English README should state the Node floor");
assertIncludes(chineseReadme, "Node.js 22.19.0 或更高版本", "the Chinese README should state the Node floor");

for (const implementationDetail of ["setStatus()", "SDK packaging", "SDK 打包", "cacheRead /", "agent_settled", "sessionManager.getBranch", "theme: { light:", "editor.workingSweep", "npm run check", "npm run pack:dry"]) {
	for (const document of [readme, chineseReadme]) {
		assert.ok(!document.includes(implementationDetail), `the product README should leave ${implementationDetail} to development notes`);
	}
}
assert.match(readme, /full-width preview/i, "describe the preview without claiming identical screen coordinates");
assertIncludes(chineseReadme, "完整输入区宽度", "describe the full-width preview");
assertIncludes(readme, "**Activity**", "the English README should introduce Activity");
assertIncludes(chineseReadme, "Activity 状态", "the Chinese README should introduce Activity");
assertIncludes(readme, "Activity defaults to **Text**", "document the default activity mode");
assertIncludes(chineseReadme, "活动状态默认使用 **Text**", "document the default activity mode");

assert.match(manifest.description ?? "", /editor.*status line.*Pi/, "package description should identify Pi and the editor/status line");
assert.ok(manifest.files?.includes("README*.md"), "the npm package should include both language READMEs");
assert.deepEqual(manifest.pi?.extensions, ["./index.ts"], "the Pi extension entry should remain unchanged");
assert.equal(manifest.pi?.image, GALLERY_GIF, "the Pi package gallery should use the animated GIF preview");
assert.equal(manifest.pi?.video, undefined, "the Pi package manifest should not retain an MP4 preview");

await Promise.all([
	access("assets/input-surface.png"),
	access("assets/settings.png"),
	access("assets/themes.gif"),
	access("assets/surface-activity.gif"),
	access("assets/live-speed.gif"),
]);
for (const asset of ["themes.gif", "surface-activity.gif", "live-speed.gif"]) {
	const bytes = await readFile(`assets/${asset}`);
	assert.equal(bytes.subarray(0, 6).toString("ascii"), "GIF89a", `${asset} should be a GIF89a animation`);
	assert.ok(bytes.byteLength < 5_000_000, `${asset} should remain suitable for a README`);
}

console.log("✓ concise bilingual README and gallery metadata checks passed");
