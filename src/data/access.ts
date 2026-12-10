// How you get from the street to the platform at each metro station.
//
// There is no open dataset with walking times inside Stockholm metro stations
// (SL's GTFS data has no pathways.txt / traversal times), so we estimate:
//
//  - ENTRANCES: street entrances (railway=subway_entrance) from OpenStreetMap,
//    © OpenStreetMap contributors, ODbL. Fetched December 2026. Used to measure
//    the walk to the nearest entrance instead of the middle of the station.
//  - ACCESS: station type and platform depth from each station's Wikipedia
//    article (December 2026). Depth decides how long escalators/lifts take.
//    Values marked "est." had no depth on Wikipedia and are estimates.

export type StationKind = "underground" | "partial" | "surface";

export interface Access {
  kind: StationKind;
  /** Platform depth in metres below street level, when underground. */
  depth?: number;
  /** Deeper platforms for some lines at interchanges (e.g. the blue line). */
  depthByGroup?: Partial<Record<"blue" | "red" | "green", number>>;
  /** Known entrance → platform time in minutes (normal pace); overrides the depth estimate. */
  minutes?: number;
}

const U = (depth: number): Access => ({ kind: "underground", depth });
const S: Access = { kind: "surface" }; // at grade, elevated or embankment

export const ACCESS: Record<string, Access> = {
  "Abrahamsberg": S, "Akalla": U(20), "Alby": U(24), "Alvik": S, "Aspudden": U(22),
  "Axelsberg": S, "Bagarmossen": U(19), "Bandhagen": S, "Bergshamra": U(15) /* est. */,
  "Björkhagen": S, "Blackeberg": S, "Blåsut": S, "Bredäng": S, "Brommaplan": S,
  "Danderyds sjukhus": U(7), "Duvbo": U(20), "Enskede gård": S, "Farsta": S,
  "Farsta strand": U(5), "Fittja": S,
  "Fridhemsplan": { kind: "underground", depth: 8, depthByGroup: { blue: 25 } } /* est. */,
  "Fruängen": S, "Gamla stan": S, "Globen": S, "Gubbängen": S, "Gullmarsplan": S,
  "Gärdet": { kind: "underground", depth: 22, minutes: 4 } /* set by hand: long walk inside */, "Hagsätra": S, "Hallonbergen": U(28), "Hallunda": S,
  "Hammarbyhöjden": S, "Hjulsta": U(20), "Hornstull": U(13), "Husby": U(20) /* est. */,
  "Huvudsta": U(25), "Hägerstensåsen": S, "Hässelby gård": S, "Hässelby strand": S,
  "Högdalen": S, "Hökarängen": S, "Hötorget": U(8) /* est. */, "Islandstorget": S,
  "Johannelund": S, "Karlaplan": U(23), "Kista": S, "Kristineberg": S,
  "Kungsträdgården": U(34), "Kärrtorp": S, "Liljeholmen": { kind: "partial", depth: 10 } /* est. */,
  "Mariatorget": U(20), "Masmo": U(20), "Medborgarplatsen": U(6), "Midsommarkransen": U(17),
  "Mälarhöjden": U(33), "Mörby centrum": U(20), "Norsborg": S, "Näckrosen": U(25) /* est. */,
  "Odenplan": U(9), "Rinkeby": U(29), "Rissne": U(25), "Ropsten": S, "Råcksta": S,
  "Rådhuset": U(25) /* est. */, "Rådmansgatan": U(8), "Rågsved": S, "S:t Eriksplan": U(10) /* est. */,
  "Sandsborg": S, "Skanstull": U(5), "Skarpnäck": U(25), "Skogskyrkogården": S,
  "Skärholmen": U(5), "Skärmarbrink": S, "Slussen": U(7), "Sockenplan": S,
  "Solna centrum": U(27), "Solna strand": U(28), "Stadion": U(35), "Stadshagen": U(25) /* est. */,
  "Stora mossen": S, "Stureby": S, "Sundbybergs centrum": U(26), "Svedmyra": S, "Sätra": S,
  "T-Centralen": { kind: "underground", depth: 8, depthByGroup: { blue: 25 } } /* est. */,
  "Tallkrogen": S, "Tekniska högskolan": U(18), "Telefonplan": S, "Tensta": U(20),
  "Thorildsplan": S, "Universitetet": U(25), "Vårberg": S, "Vårby gård": S, "Vällingby": S,
  "Västertorp": S, "Västra skogen": U(40), "Zinkensdamm": U(19), "Åkeshov": S,
  "Ängbyplan": S, "Örnsberg": S, "Östermalmstorg": U(38),
};

export const ENTRANCES: Record<string, [number, number][]> = {"Abrahamsberg":[[59.33641,17.95273],[59.33657,17.95312]],"Akalla":[[59.41395,17.91767],[59.41535,17.91297]],"Alby":[[59.23903,17.84508],[59.23995,17.84619]],"Alvik":[[59.3335,17.98382],[59.33362,17.98036],[59.3335,17.98033]],"Aspudden":[[59.30642,18.00108],[59.30643,18.00108]],"Axelsberg":[[59.30435,17.97487]],"Bagarmossen":[[59.27629,18.13124],[59.27627,18.13118],[59.27594,18.13166]],"Bandhagen":[[59.26993,18.04933]],"Bergshamra":[[59.37942,18.03811],[59.38149,18.03605]],"Björkhagen":[[59.29137,18.1154],[59.29087,18.11552]],"Blackeberg":[[59.34791,17.88374],[59.3481,17.88355],[59.34801,17.88334],[59.34817,17.88324]],"Blåsut":[[59.29004,18.09109]],"Bredäng":[[59.29479,17.93415]],"Brommaplan":[[59.33841,17.93889],[59.33829,17.93969]],"Danderyds sjukhus":[[59.39214,18.04175],[59.39003,18.04292],[59.38994,18.04215],[59.39002,18.04265],[59.39222,18.04004],[59.39012,18.04263],[59.39017,18.042]],"Duvbo":[[59.36775,17.965]],"Enskede gård":[[59.2896,18.07015],[59.28933,18.07017],[59.28956,18.07003]],"Farsta":[[59.24333,18.09327],[59.24345,18.09334]],"Farsta strand":[[59.23531,18.10167],[59.23664,18.10612],[59.23666,18.10113]],"Fittja":[[59.24772,17.8612]],"Fridhemsplan":[[59.33237,18.02895],[59.33462,18.03288],[59.33421,18.03216],[59.33496,18.02515],[59.33227,18.02908],[59.33425,18.03265],[59.33453,18.03295],[59.33432,18.03286]],"Fruängen":[[59.28588,17.96489],[59.28573,17.96503]],"Gamla stan":[[59.32288,18.06667],[59.32341,18.06818],[59.32301,18.06764]],"Globen":[[59.2945,18.07823],[59.2944,18.07743]],"Gubbängen":[[59.2622,18.08238],[59.2622,18.08229],[59.26405,18.08206]],"Gullmarsplan":[[59.29966,18.08005],[59.29912,18.0812],[59.29776,18.08133],[59.29904,18.08069],[59.29886,18.08152],[59.2982,18.082],[59.29806,18.08168],[59.29908,18.08097],[59.2991,18.08107]],"Gärdet":[[59.3448,18.09826],[59.34774,18.10144]],"Hagsätra":[[59.26224,18.01311]],"Hallonbergen":[[59.37545,17.96962],[59.37549,17.96809]],"Hallunda":[[59.2442,17.82612],[59.24263,17.82626]],"Hammarbyhöjden":[[59.29492,18.10649],[59.29479,18.10199],[59.29483,18.10624],[59.29479,18.1027]],"Hjulsta":[[59.39628,17.88803]],"Hornstull":[[59.31631,18.03402],[59.31571,18.03428],[59.31664,18.03861],[59.31576,18.03352]],"Husby":[[59.40818,17.92882],[59.40998,17.92583],[59.40992,17.92579],[59.40817,17.92872]],"Huvudsta":[[59.34973,17.98718],[59.34972,17.98708]],"Hägerstensåsen":[[59.29557,17.97955],[59.29446,17.97659]],"Hässelby gård":[[59.36689,17.84349],[59.367,17.84405]],"Hässelby strand":[[59.36104,17.83211],[59.36135,17.83235]],"Högdalen":[[59.26341,18.04265]],"Hökarängen":[[59.25792,18.08251],[59.25626,18.08397]],"Hötorget":[[59.33553,18.06299],[59.33535,18.0632],[59.33557,18.06417],[59.33576,18.06394],[59.33456,18.06539],[59.33662,18.06291],[59.33449,18.06485],[59.33444,18.06377],[59.33636,18.06241]],"Islandstorget":[[59.34604,17.89299],[59.34597,17.89353]],"Johannelund":[[59.36803,17.85821]],"Karlaplan":[[59.3404,18.09377],[59.34073,18.09304],[59.33845,18.09025],[59.3383,18.091]],"Kista":[[59.40369,17.94173],[59.40202,17.94334],[59.40365,17.94163],[59.40367,17.94168]],"Kristineberg":[[59.33285,18.00293]],"Kungsträdgården":[[59.3306,18.06849],[59.33079,18.07354],[59.3307,18.06922]],"Kärrtorp":[[59.28402,18.11473]],"Liljeholmen":[[59.31011,18.02211],[59.30992,18.02022],[59.31042,18.0217],[59.31073,18.02398],[59.31086,18.024]],"Mariatorget":[[59.3173,18.05775],[59.31697,18.06327],[59.31386,18.06419],[59.31408,18.06378],[59.31382,18.06398]],"Masmo":[[59.2498,17.88165]],"Medborgarplatsen":[[59.31436,18.07376],[59.31427,18.07305],[59.31543,18.07316]],"Midsommarkransen":[[59.30164,18.0125],[59.30248,18.01101]],"Mälarhöjden":[[59.30092,17.95691]],"Mörby centrum":[[59.39841,18.03559],[59.39845,18.0363],[59.39803,18.0351]],"Norsborg":[[59.24384,17.81429]],"Näckrosen":[[59.36639,17.98318],[59.36659,17.98435],[59.3685,17.97992]],"Odenplan":[[59.34296,18.04953],[59.34315,18.04989],[59.34298,18.04558],[59.34313,18.04934],[59.34289,18.04953],[59.34298,18.0501],[59.3429,18.05011],[59.34295,18.05015]],"Rinkeby":[[59.38853,17.92877],[59.38833,17.92833]],"Rissne":[[59.37574,17.94021]],"Ropsten":[[59.35552,18.0995],[59.35484,18.09821],[59.35752,18.10232],[59.35727,18.10255],[59.35738,18.1027]],"Råcksta":[[59.35526,17.88208]],"Rådhuset":[[59.33124,18.046],[59.32989,18.04182],[59.33036,18.04107],[59.33038,18.04207],[59.33022,18.04682],[59.32868,18.04714],[59.3303,18.04131],[59.33025,18.04652]],"Rådmansgatan":[[59.34236,18.05742],[59.34028,18.05873],[59.34032,18.05927],[59.34215,18.0569]],"Rågsved":[[59.25642,18.02776],[59.25649,18.02781]],"S:t Eriksplan":[[59.34173,18.03774],[59.33961,18.03722],[59.3398,18.03642],[59.33935,18.03731]],"Sandsborg":[[59.2848,18.09237]],"Skanstull":[[59.30985,18.07517],[59.30784,18.07578],[59.30807,18.07658],[59.30752,18.07591],[59.30755,18.07612],[59.30801,18.07625],[59.30813,18.07656]],"Skarpnäck":[[59.26637,18.13298]],"Skogskyrkogården":[[59.27917,18.09545]],"Skärholmen":[[59.27678,17.90638],[59.27692,17.90861]],"Skärmarbrink":[[59.29538,18.09044]],"Slussen":[[59.31803,18.07147],[59.31923,18.07255],[59.31952,18.07218]],"Sockenplan":[[59.28329,18.0706]],"Solna centrum":[[59.36124,17.99766],[59.36118,17.99683],[59.35869,17.99917],[59.35872,17.99917],[59.35866,17.99902],[59.35866,17.99862]],"Solna strand":[[59.35453,17.97347]],"Stadion":[[59.33979,18.08138],[59.34267,18.08135],[59.34335,18.0822],[59.34332,18.08172],[59.34287,18.08201]],"Stadshagen":[[59.33831,18.01384],[59.33682,18.01669],[59.33682,18.01768],[59.33836,18.01369]],"Stora mossen":[[59.33452,17.96678],[59.3344,17.96672]],"Stureby":[[59.27463,18.05502],[59.27451,18.05508]],"Sundbybergs centrum":[[59.36313,17.97044],[59.36076,17.97092],[59.36094,17.97257],[59.36114,17.97185]],"Svedmyra":[[59.27765,18.06762],[59.27748,18.06732]],"Sätra":[[59.2851,17.92127]],"T-Centralen":[[59.33069,18.05954],[59.33248,18.06255],[59.33218,18.05756],[59.33032,18.05925],[59.33059,18.05897],[59.33227,18.06355],[59.33089,18.05939],[59.33137,18.05983],[59.3328,18.05763],[59.33297,18.05898],[59.33293,18.05834],[59.33123,18.05944],[59.33087,18.05947],[59.33072,18.05956],[59.33136,18.05991],[59.33206,18.05858],[59.33125,18.05876],[59.33009,18.05728]],"Tallkrogen":[[59.27113,18.08534]],"Tekniska högskolan":[[59.34674,18.06621],[59.34508,18.07133],[59.3473,18.06688],[59.34562,18.07173],[59.34595,18.07162],[59.34577,18.07114]],"Telefonplan":[[59.29809,17.99694],[59.29818,17.99678]],"Tensta":[[59.3939,17.90421],[59.3948,17.89955]],"Thorildsplan":[[59.33183,18.01603],[59.33112,18.01598]],"Universitetet":[[59.36517,18.05471]],"Vårby gård":[[59.26457,17.88443],[59.26437,17.88453]],"Vällingby":[[59.36307,17.87168],[59.36315,17.87233],[59.3634,17.87184],[59.36343,17.87244],[59.36447,17.86971]],"Västertorp":[[59.29059,17.96532],[59.29204,17.96839]],"Västra skogen":[[59.34768,18.00381]],"Zinkensdamm":[[59.31774,18.05007]],"Örnsberg":[[59.30551,17.98907]],"Östermalmstorg":[[59.33624,18.07989],[59.3352,18.07487],[59.33643,18.07889],[59.33505,18.07395],[59.33482,18.07372],[59.33463,18.07394]]};
