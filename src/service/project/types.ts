export interface Project {
  employer: ProjectEmployer;
  id: string;
  img?: string;
  nameKey: string;
  skills: string[];
  previewImgs?: string[];
  previewVideos?: string[];
  story: ProjectStory;
}

export interface ProjectStory {
  sections: ProjectStorySection[];
}

export type DiagramColor = "teal" | "blue" | "purple";

export interface DiagramSection {
  id: string;
  type: "diagram";
  direction?: "horizontal" | "vertical";
  nodes: {
    id: string;
    icon?: string;
    color?: DiagramColor;
    items?: string[];
    level?: number;
    column?: number;
  }[];
  edges: {
    id?: string;
    from: string;
    to: string;
    variant?: "solid" | "dashed";
    direction?: "forward" | "bidirectional" | "none";
  }[];
  groups?: { id: string; nodes: string[]; items?: string[] }[];
  showLegend?: boolean;
}

export type DecisionField = "constraint" | "approach" | "tradeoffs" | "outcome";

export interface DecisionsSection {
  id: string;
  type: "decisions";
  decisions: {
    id: string;
    fields: DecisionField[];
  }[];
}

export type ProjectStorySection =
  | DiagramSection
  | DecisionsSection
  | {
      id: string;
      type: "challenge";
    }
  | {
      id: string;
      type: "outcome";
    }
  | {
      id: string;
      type: "text";
      subsections?: string[];
    }
  | {
      id: string;
      steps: string[];
      type: "timeline";
    }
  | {
      id: string;
      nodes: string[];
      type: "architecture";
    };

export interface LocalizedProject extends Project {
  name: string;
}

export type ProjectEmployer =
  | "faro"
  | "independent"
  | "launchBrigade"
  | "mobian"
  | "various";
