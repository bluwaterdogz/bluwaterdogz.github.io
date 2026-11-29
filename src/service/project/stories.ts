import { ProjectStory } from "./types";

export const projectStories: Record<string, ProjectStory> = {
  "1": {
    sections: [
      { id: "overview", type: "text" },
      {
        id: "contributions",
        nodes: ["features", "reactive", "cqrs", "database", "versioning", "testing", "delivery"],
        type: "architecture",
      },
    ],
  },
  "2": {
    sections: [
      { id: "overview", type: "text" },
      {
        id: "contributions",
        nodes: ["video", "sessions", "state", "performance", "legacy"],
        type: "architecture",
      },
      { id: "leadership", type: "text" },
      { id: "outcome", type: "outcome" },
    ],
  },
  "3": {
    sections: [
      { id: "overview", type: "text" },
      {
        id: "contributions",
        nodes: ["theme", "surveys", "responsive", "leadership", "maintenance"],
        type: "architecture",
      },
    ],
  },
  "4": {
    sections: [
      { id: "overview", type: "text" },
      {
        id: "contributions",
        nodes: ["theme", "animations", "tooling", "ownership"],
        type: "architecture",
      },
    ],
  },
  "5": {
    sections: [
      { id: "overview", type: "text" },
      {
        id: "contributions",
        nodes: ["modeling", "processing", "service", "evaluation"],
        type: "architecture",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "6": {
    sections: [
      { id: "overview", type: "text" },
      {
        id: "contributions",
        nodes: ["identity", "policies", "provisioning", "api"],
        type: "architecture",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "7": {
    sections: [{ id: "overview", type: "text" }],
  },
  "8": {
    sections: [
      { id: "overview", type: "text" },
    ],
  },
  "9": {
    sections: [
      { id: "challenge", type: "challenge" },
      {
        id: "architecture",
        nodes: ["interface", "api", "search", "exports"],
        type: "architecture",
      },
      {
        id: "progression",
        steps: ["discover", "connect", "interact", "export", "validate"],
        type: "timeline",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "10": {
    sections: [
      { id: "challenge", type: "challenge" },
      {
        id: "pipeline",
        steps: [
          "ingest",
          "normalize",
          "dedupe",
          "classify",
          "persist",
          "recover",
        ],
        type: "timeline",
      },
      {
        id: "architecture",
        nodes: ["urls", "services", "serverless", "diagnostics"],
        type: "architecture",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "11": {
    sections: [
      { id: "challenge", type: "challenge" },
      {
        id: "architecture",
        nodes: ["platforms", "resolution", "pipelines", "workflows"],
        type: "architecture",
      },
      {
        id: "progression",
        steps: ["connect", "reconcile", "sync", "present"],
        type: "timeline",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "12": {
    sections: [
      {
        id: "architecture",
        nodes: ["frontend", "apis", "pipelines", "infrastructure"],
        type: "architecture",
      },
      {
        id: "progression",
        steps: ["identify", "improve", "release", "monitor"],
        type: "timeline",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "13": {
    sections: [
      { id: "challenge", type: "challenge" },
      {
        id: "architecture",
        nodes: ["tokens", "patterns", "integration", "coverage"],
        type: "architecture",
      },
      {
        id: "progression",
        steps: ["audit", "systemize", "integrate", "validate"],
        type: "timeline",
      },
      { id: "outcome", type: "outcome" },
    ],
  },
};
