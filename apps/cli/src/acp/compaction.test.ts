import type { AgentSideConnection } from "@agentclientprotocol/sdk";
import { describe, expect, it, vi } from "vitest";
import type { Config } from "../utils/types";

vi.mock("../runtime/prompt", () => ({
	resolveSystemPrompt: vi.fn().mockResolvedValue("system prompt"),
}));

const { AcpAgent } = await import("./acpAgent");

type AgentWithConfig = {
	buildConfig(session: unknown): Promise<Config>;
};

function buildConfig(
	options?: ConstructorParameters<typeof AcpAgent>[1],
): Promise<Config> {
	const agent = new AcpAgent({} as AgentSideConnection, options);
	return (agent as unknown as AgentWithConfig).buildConfig({
		cwd: process.cwd(),
		currentMode: "act",
		currentProviderId: "anthropic",
		currentModelId: "claude-sonnet",
		autoApproveTools: false,
	});
}

describe("ACP compaction", () => {
	it("enables compaction by default, like the normal CLI path", async () => {
		const config = await buildConfig();

		expect(config.compaction).toEqual({ enabled: true });
	});

	it("applies the strategy from --compaction basic", async () => {
		const config = await buildConfig({ compactionMode: "basic" });

		expect(config.compaction).toEqual({ enabled: true, strategy: "basic" });
	});

	it("disables compaction when --compaction off is given", async () => {
		const config = await buildConfig({ compactionMode: "off" });

		expect(config.compaction).toEqual({ enabled: false });
	});
});
