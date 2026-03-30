/**
 * Ambient types for the OpenClaw plugin host SDK (resolved at runtime when loaded by OpenClaw).
 */
declare module "openclaw/plugin-sdk/plugin-entry" {
  import type { TSchema } from "@sinclair/typebox";

  export interface ToolContentText {
    type: "text";
    text: string;
  }

  export interface RegisterToolOptions<TParams extends TSchema> {
    name: string;
    description: string;
    parameters: TParams;
    execute: (
      id: string,
      params: import("@sinclair/typebox").Static<TParams>,
    ) => Promise<{ content: ToolContentText[] }>;
  }

  export interface PluginApi {
    registerTool<TParams extends TSchema>(opts: RegisterToolOptions<TParams>): void;
  }

  export interface PluginEntry {
    id: string;
    name: string;
    description?: string;
    register: (api: PluginApi) => void;
  }

  export function definePluginEntry(entry: PluginEntry): PluginEntry;
}
