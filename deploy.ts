import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { cpSync, existsSync, realpathSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface DeployOptions {
	source: string;
	target?: string;
	branch: string;
	message: string;
	dryRun: boolean;
	force: boolean;
	help: boolean;
}

interface DeployContext {
	options: DeployOptions;
	repoRoot: string;
	sourceDir: string;
	targetDir: string;
	baseRef: string;
}

const defaults: DeployOptions = {
	source: "build",
	branch: "build",
	message: "🚀 Deploy commit",
	dryRun: false,
	force: false,
	help: false,
};

const helpText = `Deploys a built directory to a Git branch using a temporary worktree.

Usage: vpx deploy.ts [options]

Options:
  --source PATH       Build directory relative to the repository root (default: build)
  --target PATH       Worktree path; it must not already exist (default: unique temp path)
  --branch NAME       Local or origin-tracking branch to deploy to (default: build)
  --message TEXT      Commit message (default: "🚀 Deploy commit")
  --dry-run           Validate and print the plan without changing files or Git refs
  --force             Opt in to a force-with-lease push if a normal push is rejected
  --help              Show this help

By default, deployment uses a normal push. Existing target paths are never removed.`;

export const parseArgs = (args: string[] = process.argv.slice(2)): DeployOptions => {
	const options: DeployOptions = { ...defaults };
	const valueOptions = new Set(["--source", "--target", "--branch", "--message"]);

	for (let index = 0; index < args.length; index += 1) {
		const arg = args[index];
		const separator = arg.indexOf("=");
		const flag = separator === -1 ? arg : arg.slice(0, separator);
		const inlineValue = separator === -1 ? undefined : arg.slice(separator + 1);

		if (flag === "--help" || flag === "-h") {
			options.help = true;
			continue;
		}
		if (flag === "--dry-run") {
			options.dryRun = true;
			continue;
		}
		if (flag === "--force") {
			options.force = true;
			continue;
		}
		if (!valueOptions.has(flag)) {
			throw new Error(`Unknown option: ${arg}`);
		}

		const value = inlineValue ?? args[index + 1];
		if (!value || value.startsWith("--")) {
			throw new Error(`Option ${flag} requires a value.`);
		}
		if (inlineValue === undefined) index += 1;

		switch (flag) {
			case "--source":
				options.source = value;
				break;
			case "--target":
				options.target = value;
				break;
			case "--branch":
				options.branch = value;
				break;
			case "--message":
				options.message = value;
				break;
		}
	}

	return options;
};

const runGit = (cwd: string, args: string[], stdio: "inherit" | "pipe" = "pipe"): string => {
	const output = execFileSync("git", args, { cwd, encoding: "utf8", stdio });
	return typeof output === "string" ? output.trim() : "";
};

const isWithin = (parent: string, candidate: string): boolean => {
	const relative = path.relative(parent, candidate);
	return relative === "" || (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
};

const branchRefExists = (repoRoot: string, ref: string): boolean => {
	try {
		runGit(repoRoot, ["rev-parse", "--verify", "--quiet", ref]);
		return true;
	} catch {
		return false;
	}
};

const prepareDeploy = (options: DeployOptions): DeployContext => {
	const repoRoot = realpathSync(runGit(process.cwd(), ["rev-parse", "--show-toplevel"]));
	const sourcePath = path.resolve(repoRoot, options.source);
	if (!existsSync(sourcePath) || !statSync(sourcePath).isDirectory()) {
		throw new Error(`Source directory does not exist: ${sourcePath}`);
	}

	const sourceDir = realpathSync(sourcePath);
	if (!isWithin(repoRoot, sourceDir) || sourceDir === repoRoot) {
		throw new Error("The source directory must be inside the repository and cannot be the repository root.");
	}
	if (existsSync(path.join(sourceDir, ".git"))) {
		throw new Error("The source directory must not contain Git metadata.");
	}

	runGit(repoRoot, ["check-ref-format", "--branch", options.branch]);
	if (!options.message.trim()) {
		throw new Error("Commit message cannot be empty.");
	}
	if (!runGit(repoRoot, ["remote", "get-url", "origin"])) {
		throw new Error('Git remote "origin" is not configured.');
	}

	const localRef = `refs/heads/${options.branch}`;
	const remoteRef = `refs/remotes/origin/${options.branch}`;
	const baseRef = branchRefExists(repoRoot, remoteRef) ? remoteRef : branchRefExists(repoRoot, localRef) ? localRef : null;
	if (!baseRef) {
		throw new Error(`Branch "${options.branch}" was not found locally or under origin. Fetch it before deploying.`);
	}

	const targetDir = options.target ? path.resolve(repoRoot, options.target) : path.join(tmpdir(), `games-deploy-${process.pid}-${randomUUID()}`);
	const targetParent = path.dirname(targetDir);
	if (!existsSync(targetParent) || !statSync(targetParent).isDirectory()) {
		throw new Error(`Target parent directory must exist: ${targetParent}`);
	}
	const resolvedTarget = path.join(realpathSync(targetParent), path.basename(targetDir));
	const gitDir = realpathSync(path.resolve(repoRoot, runGit(repoRoot, ["rev-parse", "--git-dir"])));
	if (resolvedTarget === repoRoot || isWithin(gitDir, resolvedTarget)) {
		throw new Error("The worktree target must be different from the repository and source directories.");
	}
	if (isWithin(sourceDir, resolvedTarget) || isWithin(resolvedTarget, sourceDir)) {
		throw new Error("The worktree target and source directory must not contain one another.");
	}
	if (existsSync(resolvedTarget)) {
		throw new Error(`Target already exists; it will not be removed: ${resolvedTarget}`);
	}

	return { options, repoRoot, sourceDir, targetDir: resolvedTarget, baseRef };
};

const formatCommand = (command: string, args: string[]): string => [command, ...args].map((part) => JSON.stringify(part)).join(" ");

const printPlan = ({ options, repoRoot, sourceDir, targetDir, baseRef }: DeployContext): void => {
	const pushArgs = options.force
		? ["push", "--force-with-lease", "origin", `HEAD:refs/heads/${options.branch}`]
		: ["push", "origin", `HEAD:refs/heads/${options.branch}`];

	console.log("Dry-run: no files or Git refs were changed.\n");
	console.log(`Repository: ${repoRoot}`);
	console.log(`Source:     ${sourceDir}`);
	console.log(`Target:     ${targetDir}`);
	console.log(`Base ref:   ${baseRef}`);
	console.log("\nPlanned operations:");
	console.log(`  ${formatCommand("git", ["worktree", "add", "--detach", "--no-checkout", targetDir, baseRef])}`);
	console.log(`  Copy ${JSON.stringify(sourceDir)} into ${JSON.stringify(targetDir)}`);
	console.log(`  ${formatCommand("git", ["add", "-A"])}`);
	console.log(`  ${formatCommand("git", ["commit", "-m", options.message])}`);
	console.log(`  ${formatCommand("git", pushArgs)}`);
	console.log(`  Remove only the temporary worktree at ${JSON.stringify(targetDir)}`);
};

const executeDeploy = ({ options, repoRoot, sourceDir, targetDir, baseRef }: DeployContext): void => {
	let worktreeAdded = false;
	try {
		console.log(`Creating temporary worktree for ${options.branch}…`);
		runGit(repoRoot, ["worktree", "add", "--detach", "--no-checkout", targetDir, baseRef], "inherit");
		worktreeAdded = true;

		cpSync(sourceDir, targetDir, { recursive: true, force: true });
		runGit(targetDir, ["add", "-A"], "inherit");

		let hasStagedChanges = true;
		try {
			runGit(targetDir, ["diff", "--cached", "--quiet"]);
			hasStagedChanges = false;
		} catch (error) {
			if (typeof error === "object" && error !== null && "status" in error && error.status !== 1) {
				throw error;
			}
		}

		if (hasStagedChanges) {
			runGit(targetDir, ["commit", "-m", options.message], "inherit");
		} else {
			console.log("No changes to commit; pushing the existing branch state.");
		}

		const pushArgs = options.force
			? ["push", "--force-with-lease", "origin", `HEAD:refs/heads/${options.branch}`]
			: ["push", "origin", `HEAD:refs/heads/${options.branch}`];
		runGit(targetDir, pushArgs, "inherit");
		console.log(`Deployment to ${options.branch} completed.`);
	} finally {
		if (worktreeAdded) {
			try {
				runGit(repoRoot, ["worktree", "remove", "--force", targetDir], "inherit");
			} catch (error) {
				console.error(`Could not remove temporary worktree at ${targetDir}. It was left in place to avoid deleting user data.`, error);
			}
		}
	}
};

export const main = (args: string[] = process.argv.slice(2)): void => {
	const options = parseArgs(args);
	if (options.help) {
		console.log(helpText);
		return;
	}

	const context = prepareDeploy(options);
	if (options.dryRun) {
		printPlan(context);
		return;
	}

	console.log(`Deploying ${context.sourceDir} to origin/${options.branch}${options.force ? " (force-with-lease enabled)" : ""}.`);
	executeDeploy(context);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (error) {
		console.error(`Deployment failed: ${error instanceof Error ? error.message : String(error)}`);
		process.exitCode = 1;
	}
}
