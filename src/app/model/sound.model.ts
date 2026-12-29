export interface Sound {
  id: number;
  nom: string;
  tags: string[];
  son: string;
  image: string;
  toRepeat: boolean;
}

export interface SoundVo {
  nom: string;
  tags: string[];
  son: string;
  image: string;
  toRepeat: boolean;
  isValide: boolean;
}
