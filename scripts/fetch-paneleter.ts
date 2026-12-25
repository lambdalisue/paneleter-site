import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { clone, repository } from "../src/source.ts";

const git = (...args: string[]) => execFileSync("git", args, { stdio: "inherit" });

if (existsSync(clone)) git("-C", clone, "fetch", "--quiet", "--tags", "--force", "origin");
else git("clone", "--quiet", "--bare", repository, clone);
