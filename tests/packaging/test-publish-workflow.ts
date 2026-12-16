import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";

const workflow = await readFile(".github/workflows/publish-npm.yml", "utf8");

assert.match(workflow, /push:\r?\n\s+tags:\r?\n\s+- "v\*"/, "the workflow should publish only from version tags");
assert.match(workflow, /workflow_dispatch:\r?\n\s+inputs:\r?\n\s+tag:/, "maintainers should be able to retry an existing version tag");
assert.match(workflow, /uses: \.\/\.github\/workflows\/validate\.yml/, "the publish job should depend on the reusable validation workflow");
assert.match(workflow, /id-token: write/, "trusted publishing should use the short-lived OIDC token");
assert.match(workflow, /package_version=.*package\.json/, "the workflow should read the package version");
assert.match(workflow, /RELEASE_TAG: \$\{\{ inputs\.tag \|\| github\.ref_name \}\}/, "manual retries should identify the existing release tag");
assert.match(workflow, /test "\$RELEASE_TAG" = "v\$\{package_version\}"/, "the tag and package version must agree");
assert.match(workflow, /npm publish --access public/, "the workflow should publish the package publicly");
assert.ok(!workflow.includes("NPM_TOKEN") && !workflow.includes("NODE_AUTH_TOKEN"), "publishing must not depend on a long-lived npm token");

console.log("✓ npm publishing workflow uses tag-gated OIDC publishing");
