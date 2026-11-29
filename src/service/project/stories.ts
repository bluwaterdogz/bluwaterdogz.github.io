import { ProjectStory } from "./types";

export const projectStories: Record<string, ProjectStory> = {
  "1": {
    sections: [
      { id: "overview", type: "text", subsections: ["interfaces", "domain"] },
      {
        id: "systemDiagram",
        type: "diagram",
        direction: "vertical",
        nodes: [
          { id: "frontend", color: "teal", level: 0, column: 1 },
          { id: "commands", color: "blue", level: 1, column: 0 },
          { id: "queries", color: "blue", level: 1, column: 2 },
          { id: "eventStore", color: "purple", level: 2, column: 0 },
          { id: "projections", color: "purple", level: 2, column: 2 },
        ],
        groups: [
          { id: "api", nodes: ["commands", "queries"] },
          { id: "persistence", nodes: ["eventStore", "projections"] },
        ],
        edges: [
          { from: "frontend", to: "commands" },
          { from: "frontend", to: "queries", direction: "bidirectional" },
          { from: "commands", to: "eventStore" },
          { from: "eventStore", to: "projections" },
          { from: "queries", to: "projections" },
        ],
      },
      { id: "persistence", type: "text" },
      {
        id: "contributions",
        nodes: ["testing", "e2e", "delivery"],
        type: "architecture",
      },
      { id: "engineering", type: "text" },
      { id: "outcome", type: "outcome" },
    ],
  },
  "2": {
    sections: [
      { id: "overview", type: "text" },
      { id: "frontend", type: "text" },
      {
        id: "technicalDecisions",
        type: "decisions",
        decisions: [
          {
            id: "incrementalMigration",
            fields: ["constraint", "approach", "tradeoffs", "outcome"],
          },
        ],
      },
      { id: "video", type: "text" },
      { id: "state", type: "text" },
      {
        id: "systemDiagram",
        type: "diagram",
        nodes: [
          { id: "streaming", color: "teal" },
          { id: "events", color: "teal" },
          { id: "interface", color: "purple" },
        ],
        edges: [
          { from: "streaming", to: "interface" },
          { from: "events", to: "interface", direction: "bidirectional" },
        ],
      },
      {
        id: "contributions",
        nodes: ["legacy", "video", "sessions", "performance"],
        type: "architecture",
      },
      { id: "leadership", type: "text" },
      { id: "outcome", type: "outcome" },
    ],
  },
  "3": {
    sections: [
      { id: "overview", type: "text" },
      { id: "theme", type: "text" },
      {
        id: "contributions",
        nodes: ["surveys", "responsive"],
        type: "architecture",
      },
      { id: "leadership", type: "text" },
    ],
  },
  "4": {
    sections: [
      { id: "overview", type: "text" },
      { id: "theme", type: "text" },
      {
        id: "contributions",
        nodes: ["animations", "tooling"],
        type: "architecture",
      },
      { id: "ownership", type: "text" },
    ],
  },
  "5": {
    sections: [
      { id: "overview", type: "text", subsections: ["modeling", "reporting"] },
      {
        id: "systemDiagram",
        type: "diagram",
        direction: "vertical",
        nodes: [
          { id: "interface", color: "teal", level: 0, column: 0 },
          { id: "analytics", color: "blue", level: 1, column: 0 },
          { id: "data", color: "purple", level: 2, column: 0 },
        ],
        edges: [
          { from: "interface", to: "analytics", direction: "bidirectional" },
          { from: "data", to: "analytics" },
        ],
      },
      {
        id: "contributions",
        nodes: ["service", "processing", "configuration"],
        type: "architecture",
      },
      { id: "evaluation", type: "text" },
      {
        id: "technicalDecisions",
        type: "decisions",
        decisions: [
          {
            id: "customAnalytics",
            fields: ["constraint", "approach", "tradeoffs", "outcome"],
          },
        ],
      },
      { id: "outcome", type: "outcome" },
    ],
  },
  "6": {
    sections: [
      { id: "overview", type: "text", subsections: ["federation", "policies"] },
      {
        id: "systemDiagram",
        type: "diagram",
        direction: "vertical",
        nodes: [
          { id: "external", color: "teal" },
          { id: "organization", color: "teal" },
          { id: "identity", color: "blue" },
          { id: "application", color: "purple" },
        ],
        edges: [
          { from: "external", to: "identity" },
          { from: "organization", to: "identity" },
          { from: "identity", to: "application" },
        ],
      },
      {
        id: "contributions",
        nodes: ["identity", "provisioning", "api"],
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
      { id: "interaction", type: "text" },
      {
        id: "contributions",
        nodes: ["architecture", "visualization", "controls"],
        type: "architecture",
      },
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
        id: "systemDiagram",
        type: "diagram",
        nodes: [
          { id: "records", color: "teal" },
          { id: "search", color: "blue" },
          { id: "interface", color: "purple" },
          { id: "exports", color: "purple" },
        ],
        edges: [
          { from: "records", to: "search" },
          { from: "search", to: "interface" },
          { from: "search", to: "exports" },
        ],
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
      {
        id: "systemDiagram",
        type: "diagram",
        nodes: [
          { id: "retrieval", color: "teal" },
          { id: "etl", color: "blue" },
          { id: "persist", color: "purple" },
          { id: "api", color: "teal" },
        ],
        edges: [
          { from: "retrieval", to: "etl" },
          { from: "etl", to: "persist" },
          { from: "persist", to: "api" },
        ],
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
        id: "systemDiagram",
        type: "diagram",
        nodes: [
          { id: "sources", color: "teal" },
          { id: "integration", color: "blue" },
          { id: "workflows", color: "purple" },
        ],
        edges: [
          { from: "sources", to: "integration" },
          { from: "integration", to: "workflows" },
        ],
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
        id: "systemDiagram",
        type: "diagram",
        nodes: [
          { id: "tokens", color: "teal" },
          { id: "api", color: "teal" },
          { id: "components", color: "blue" },
          { id: "interfaces", color: "purple" },
        ],
        edges: [
          { from: "tokens", to: "components" },
          { from: "api", to: "components", direction: "none" },
          { from: "components", to: "interfaces" },
        ],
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
