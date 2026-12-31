export interface InfoEntry {
  name: string;
  team?: string;
  details: string[];
}

export interface InfoBlock {
  heading?: string;
  code?: string;
  points?: string[];
  entries?: InfoEntry[];
}

export interface InfoSection {
  title: string;
  blocks: InfoBlock[];
}
