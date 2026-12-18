import { agentConfig } from "@/config/agent";
import Workbench from "@/components/workbench";

export default function Page() {
  return <Workbench configured={Boolean(process.env.DEEPSEEK_API_KEY?.trim())} model={agentConfig.model} maxInput={agentConfig.maxInputChars} maxMessages={agentConfig.maxHistoryMessages} />;
}
