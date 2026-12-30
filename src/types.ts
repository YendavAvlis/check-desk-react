export type Game={id:string;url?:string;end:number;mode:string;color:'White'|'Black';rating:number|null;opponent:string;oppRating:number|null;result:'win'|'loss'|'draw';opening:string;eco:string;accuracy:number|null;pgn:string;time:string};
export type Variation={id:string;name:string;line:string;notes:string};
export type TrainingAttempt={at:number;questions:number;errors:number;hints:number;perfect:boolean};
export type TrainingRecord={signature:string;attempts:number;perfect:number;questions:number;errors:number;hints:number;streak:number;last:number;due:number;history:TrainingAttempt[]};
export type Opening={id:string;name:string;color:'White'|'Black';against:string;line:string;match:string;level:number;notes:string;variants?:Variation[];training?:Record<string,TrainingRecord>};
export type Review={notes:string;lesson:string;critical:string;tags:string[];reviewed:boolean;phase:string;updated?:number};
export type Session={id:string;date:string;minutes:number;topic:string;notes:string};
export type EngineEval={kind:'cp'|'mate';value:number;depth:number;pv:string[];best?:string;runnerUp?:{kind:"cp"|"mate";value:number;best:string;depth:number}};
export type EngineReport={signature:string;engine:string;at:number;depth:number;positions:EngineEval[]};
export type TrainingTask={id:string;title:string;reason:string;exercise:string;target:string;gameIds:string[];action:string;date:string;minutes:number;done:boolean;note:string;completedAt:number|null};
export type TrainingPlan={created:number;mode:string;minutes:number;days:number;items:TrainingTask[]};
export type TalMatch={id:string;color:string;depth:number;moves:string[];left:number[];since:number|null};
export type TalProgress={
  position:string;
  records:Record<string,{runs:number;matched:number;clean:number;last:number}>;
  notes:Record<string,string>;
  weeks:number[];
  rapid:{id:string;game?:Game}[];
  match:TalMatch|null;
  timer:{date:string;index:number;left:number;since:number|null}|null;
};
export type State={lab?:ReturnType<typeof import("./lab-state.mjs").labDefaults>;mentor?:any;practice:Practice;adaptive:AdaptiveProgress;academy:{active:string;read:string[]};tactics:Tactics;tal:TalProgress;advanced?:any;trainingPlan?:TrainingPlan|null;engineReports?:Record<string,EngineReport>;version:number;user:string;target:number;baseline:number|null;baselineDate:string;months:number;games:Game[];stats:Record<string,any>;snapshots:{mode:string;t:number;rating:number}[];reviews:Record<string,Review>;sessions:Session[];repertoire:Opening[];ratingSync?:{user:string;archive:Record<string,{rating:number;date:number}>;refreshed:string[];peaks:string[]};lastSync?:number|null};

export type TacticalCard = {
  id:string; kind:string; title:string; source:string; fen:string; moves:string[];
  ref?:string; hint:string; prompt:string; lesson:string; played?:string; goal?:string;
  candidates?:{san:string;move:string}[]; key?:number; gameId?:string;
};
export type TacticalSession = {
  order:string[]; index:number; mode:string; focus:boolean; step:number; hinted:boolean; flipped:boolean;
  moves:string[]; finished:boolean;
  timer:{minutes:number;left:number;since:number|null}|null;
  answer:{grade:string;move:string|null;at:number}|null;
};
export type TacticalScore = Pick<EngineEval,'kind'|'value'>;
export type TacticalAttempt = {
  at:number; moves:string[]; depth:number; fen:string; before:TacticalScore; after:TacticalScore; result:string;
};
export type Tactics = {
  session:TacticalSession|null; bar:boolean; depth:number;
  reviews:Record<string,{grade:string;count:number;streak:number;at:number;due:number;first:number}>;
  attempts:Record<string,TacticalAttempt[]>;
};

export type SparGame={id:string;color:string;style:string;level:string;origin:string;start:number;moves:string[]};
export type SparResult=SparGame & {reason:string;result:string;at:number};
export type AdaptiveProgress={match:SparGame|null;history:SparResult[];practice:Record<string,{runs:number;streak:number;clean:number;at:number}>};
export type TrainingProps={s:State;busy:boolean;save:(next:State)=>void;navigate:(tab:string,section?:string)=>void;target:string};

export type CoachTask = {tab:string;title:string;reason:string;target:string;minutes:number;done:boolean};
export type CoachDay = {date:string;minutes:number;focus:string;tasks:CoachTask[];note:string};
export type Practice = {minutes:number;focus:string;days:CoachDay[];
 workbook?:Record<string,"solved"|"retry">;
 attempts:{kind:string;id:string;score:number;max:number;assisted:boolean;at:number}[];
 play:{id:string;depth:number;assisted:boolean;moves:string[]}|null};
