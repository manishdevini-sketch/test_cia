export type Persona = {
  personaId: string;
  name: string;
};

export type Level4 = {
  id: string;
  name: string;
  personas: Persona[] | null;
};

export type Level3 = {
  id: string;
  name: string;
  level4: Level4[] | null;
};

export type Level2 = {
  id: string;
  name: string;
  level3: Level3[] | null;
};

export type Level1 = {
  id: string;
  name: string;
  level2: Level2[] | null;
};

export type LevelStructure = {
  id: string;
  name: string;
  level: string;
};

export type Data = Level1[] | null;

export type SelectedItem = {
  id: string;
  name: string;
  level: number;
  selected: boolean;
};

export type LevelIds = {
  level01Ids: string[];
  level02Ids: string[];
  level03Ids: string[];
  stakeholders: string[];
};
