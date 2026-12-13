export type Game={id:string;url?:string;end:number;mode:string;color:'White'|'Black';rating:number|null;opponent:string;oppRating:number|null;result:'win'|'loss'|'draw';opening:string;eco:string;accuracy:number|null;pgn:string;time:string};
export type Variation={id:string;name:string;line:string;notes:string};
export type TrainingAttempt={at:number;questions:number;errors:number;hints:number;perfect:boolean};
export type TrainingRecord={signature:string;attempts:number;perfect:number;questions:number;errors:number;hints:number;streak:number;last:number;due:number;history:TrainingAttempt[]};
export type Opening={id:string;name:string;color:'White'|'Black';against:string;line:string;match:string;level:number;notes:string;variants?:Variation[];training?:Record<string,TrainingRecord>};
export type Review={notes:string;lesson:string;critical:string;tags:string[];reviewed:boolean;phase:string;updated?:number};
export type Session={id:string;date:string;minutes:number;topic:string;notes:string};
export type State={version:number;user:string;target:number;baseline:number|null;baselineDate:string;months:number;games:Game[];stats:Record<string,any>;snapshots:{mode:string;t:number;rating:number}[];reviews:Record<string,Review>;sessions:Session[];repertoire:Opening[];lastSync?:number|null};
