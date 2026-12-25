import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const read=path=>readFile(new URL("../"+path,import.meta.url),"utf8");
test("public admin navigation leads to the protected Worker rather than the local editor",async()=>{
  for(const path of ["index.html","journal.html"]){
    const html=await read(path);assert.match(html,/<a href="admin\.html">Admin<\/a>/);
    assert.match(html,/<a href="admin\.html">Admin journal<\/a>/);
  }
  const admin=await read("admin.html");
  assert.match(admin,/content="0; url=https:\/\/eider-journal\.rap-1b4\.workers\.dev\/archive"/);
  assert.doesNotMatch(admin,/<script|id="editor"|GITHUB_TOKEN/);
  const legacy=await read("legacy-editor.html");assert.match(legacy,/src="admin\.js\?v=20261216-3"/);assert.match(legacy,/id="editor"/);
  assert.match(await read("admin.js"),/eider\.journal\.drafts\.v1/);
  assert.deepEqual(JSON.parse(await read("data/observations.json")),{schemaVersion:1,sessions:[]});
});
