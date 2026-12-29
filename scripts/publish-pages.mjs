// Pages is a separate, generated branch. Never switch the player's worktree,
// copy its history into the site, or push this output to the source branch.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMobile } from "./build-mobile.mjs";
import { verifyMobile } from "./mobile-build-test.mjs";

const root = fileURLToPath(new URL("../",import.meta.url));
const run = (args, input="") => execFileSync("git",args,{cwd:root,input,encoding:"utf8",windowsHide:true,
  stdio:["pipe","pipe","inherit"],maxBuffer:8*1024*1024}).trim();
const stage = process.argv[2];
const out = resolve(process.argv[3] || "");
assert.ok(["--check","--prepare","--publish"].includes(stage) && process.argv[3] && dirname(out)!==out,
  "Expected --check, --prepare or --publish and a dedicated build destination.");
const origin = run(["remote","get-url","origin"]);
const branch="refs/heads/gh-pages";
const storage=out+".pages.git";
const git=(args,input)=>run(["--git-dir="+storage,...args],input);
const saved=join(storage,"infinity-pages.json");
const treeFile=join(storage,"infinity-release.json");
const link="https://github.com/kenzolck-source/Infinity.git";
if (stage!=="--check") {
  assert.match(origin,/^(?:https:\/\/github\.com\/|git@github\.com:)kenzolck-source\/Infinity(?:\.git)?$/i);
  assert.equal(run(["branch","--show-current"]),"main");
}

function objects(files) {
  // Hash raw bytes. In particular, never treat a line ending in a binary
  // asset as text, regardless of the source repository's attributes.
  const ids=git(["hash-object","-w","--no-filters","--stdin-paths"],files.map(p=>join(out,p)).join("\n")+"\n").split(/\r?\n/);
  assert.equal(ids.length,files.length);
  const empty=git(["hash-object","-w","--stdin"],"");
  const rows=["100644 "+empty+"\t.nojekyll",...ids.map((id,i)=>"100644 "+id+"\t"+files[i])];
  git(["read-tree","--empty"]);
  git(["update-index","--index-info"],rows.join("\n")+"\n");
  return git(["write-tree"]);
}

function prepareStorage() {
  if (!existsSync(storage)) {
    run(["init","--bare","--quiet","--initial-branch=gh-pages",storage]);
    writeFileSync(saved,JSON.stringify({site:link}),{flag:"wx"});
  }
  assert.ok(lstatSync(storage).isDirectory()&&!lstatSync(storage).isSymbolicLink());
  assert.equal(JSON.parse(readFileSync(saved,"utf8")).site,link);
  assert.equal(git(["rev-parse","--is-bare-repository"]),"true");
}

if (stage!=="--publish") {
  const info=await buildMobile(out);
  const check=verifyMobile(out);
  assert.equal(check.version,info.version);
  assert.ok(check.total<1e9,"Site exceeds the Pages size limit");
  const {files}=JSON.parse(readFileSync(join(out,"release.json"),"utf8"));
  assert.ok(files.every(f=>/^(?:index\.html|src\/[\w./-]+)$/.test(f.url)&&!f.url.includes("..")));
  prepareStorage();
  const pages=objects([...files.map(f=>f.url),"release.json","version.txt","sw.js"]);
  if (stage==="--prepare") {
    run(["diff","--quiet","--","index.html","src","scripts"]);
    const source=run(["write-tree","--missing-ok"]);
    writeFileSync(treeFile,JSON.stringify({pages,source,version:info.version}));
  }
  console.log("Validated browser release",info.version,info.files,"resources",info.bootBytes,"startup bytes",info.bytes,"total bytes");
} else {
  prepareStorage();
  const {pages,source,version}=JSON.parse(readFileSync(treeFile,"utf8"));
  assert.match(pages,/^[a-f0-9]{40}$/);
  assert.equal(run(["rev-parse","HEAD^{tree}"]),source,"Source changed after the site was built");
  const head=run(["rev-parse","HEAD"]);
  assert.equal(run(["ls-remote","origin","refs/heads/main"]).split(/\s/)[0],head,"Publish the validated source first.");
  const previous=run(["ls-remote","origin",branch]).split(/\s/)[0];
  const parent=[];
  if (previous) {
    assert.match(previous,/^[a-f0-9]{40}$/);
    if (git(["for-each-ref","--format=%(objectname)",branch])!==previous)
      git(["fetch","--no-tags","--depth=1",origin,branch]);
    assert.equal(git(["cat-file","-t",previous]),"commit");
    if (git(["rev-parse",previous+"^{tree}"])===pages) {
      console.log("Pages already contains",version);
      process.exit(0);
    }
    parent.push("-p",previous);
  }
  const identity=["-c","user.name="+run(["config","user.name"]),"-c","user.email="+run(["config","user.email"])];
  const deploy=git([...identity,"commit-tree",pages,...parent,"-m","Deploy Pages from "+head.slice(0,12)]);
  git(["push","--no-follow-tags",origin,deploy+":"+branch]);
  git(["update-ref",branch,deploy]);
  assert.equal(run(["ls-remote","origin",branch]).split(/\s/)[0],deploy);
  console.log("Published Pages",version,"at",deploy.slice(0,12));
}
