const state = {
  players: [],
  transferPlayers: [],
  activeView: "overview",
  phase: "ip",
  selectedSlot: 0,
  tacticSlots: [],
  projects: [],
  savedSquadLists: [],
  savedTransferLists: [],
  savedTactics: [],
  entitlement: { plan: "free", source: "default", code: "" },
  creatorLeads: [],
  paymentLinks: {},
  customProfiles: {},
  sharedReport: null,
  session: null,
  user: null,
  scoutTarget: {
    phase: "ip",
    position: "ST",
    role: "Centre Forward",
    duty: "Default"
  }
};

const storageKey = "fm26SquadTacticLabProjects";
const customProfilesKey = "fm26SquadTacticLabCustomProfiles";
const savedSquadListsKey = "fm26SquadTacticLabSavedSquads";
const savedTransferListsKey = "fm26SquadTacticLabSavedTransfers";
const savedTacticsKey = "fm26SquadTacticLabSavedTactics";
const entitlementKey = "fm26SquadTacticLabEntitlement";
const creatorLeadsKey = "fm26SquadTacticLabCreatorLeads";
const paymentLinksKey = "fm26SquadTacticLabPaymentLinks";

// Public Supabase project values live in supabase-config.js (shared with
// success.html) so there is one place to fill them in, not two. The app
// works exactly as it always has (browser-only saves) while they are blank.
const supabaseConfig = window.SUPABASE_CONFIG || { url: "", anonKey: "" };

const supabaseClient = (supabaseConfig.url && supabaseConfig.anonKey && window.supabase)
  ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.anonKey)
  : null;

function cloudEnabled() {
  return Boolean(supabaseClient && state.user);
}

const planRank = { free: 0, pro: 1, lifetime: 1, creator: 2, owner: 3 };
const planCopy = {
  free: "Free users can test uploads, the tactic board and preview rows before upgrading.",
  pro: "Pro is unlocked: full depth, unlimited scouting, recommendations, saves, custom weights and exports.",
  lifetime: "Lifetime access is unlocked with the same feature set as Pro.",
  creator: "Creator access is unlocked: Pro features plus creator reports, share cards and outreach tools.",
  owner: "Access unlocked."
};
const hiddenOwnerCode = ["OWNER", "ACCESS", "2026"].join("-");
const licenceCodes = {
  [hiddenOwnerCode]: { plan: "owner", source: "owner" },
  "OSCAR-FREE-FOREVER": { plan: "owner", source: "owner" },
  "CREATOR-FREE-2026": { plan: "creator", source: "creator" },
  "PRO-TEST-2026": { plan: "pro", source: "test" }
};
const defaultPaymentLinks = {
  pro: "https://buy.stripe.com/5kQ5kFdxSf633u0bcTc3m02",
  creator: "https://buy.stripe.com/14A3cxgK43nl5C8cgXc3m03",
  lifetime: "https://buy.stripe.com/aFa4gB9hC0b9aWsbcTc3m04"
};

const samplePlayers = [
  { Name: "Marco Varela", Age: 26, Position: "GK", Handling: 15, Reflexes: 16, Kicking: 13, Passing: 12, Decisions: 14, Composure: 14, Pace: 9, Strength: 12 },
  { Name: "Elliot Byrne", Age: 24, Position: "DR, WBR", Tackling: 13, Marking: 12, Crossing: 15, Pace: 16, Stamina: 16, WorkRate: 15, Decisions: 12, Passing: 12 },
  { Name: "Nico Duarte", Age: 28, Position: "DC", Tackling: 16, Marking: 15, Heading: 16, Strength: 15, Pace: 12, Positioning: 15, Passing: 11, Decisions: 14 },
  { Name: "Samuel Okoro", Age: 22, Position: "DC", Tackling: 14, Marking: 13, Heading: 13, Strength: 14, Pace: 16, Positioning: 12, Passing: 13, Decisions: 12 },
  { Name: "Luca Marin", Age: 25, Position: "DL, WBL", Tackling: 12, Marking: 11, Crossing: 14, Pace: 15, Stamina: 15, WorkRate: 14, Passing: 13, OffTheBall: 12 },
  { Name: "Hugo Sanz", Age: 29, Position: "DM, MC", Tackling: 15, Marking: 14, Positioning: 15, Passing: 15, Decisions: 16, Teamwork: 15, WorkRate: 15, Strength: 13 },
  { Name: "Jules Meyer", Age: 23, Position: "MC, DM", Passing: 16, Vision: 16, Technique: 15, Decisions: 15, Composure: 14, Teamwork: 13, WorkRate: 12, Tackling: 10 },
  { Name: "Tommaso Ricci", Age: 27, Position: "MC", Passing: 14, Vision: 13, Technique: 13, WorkRate: 17, Stamina: 16, Tackling: 13, Decisions: 14, OffTheBall: 13 },
  { Name: "Amari Cole", Age: 21, Position: "AMR, MR", Dribbling: 16, Pace: 17, Acceleration: 17, Crossing: 13, OffTheBall: 14, Flair: 15, Finishing: 12, WorkRate: 10 },
  { Name: "Diego Alvarez", Age: 24, Position: "AML, ML", Dribbling: 15, Pace: 15, Acceleration: 15, Crossing: 14, Passing: 13, OffTheBall: 15, Finishing: 13, Teamwork: 12 },
  { Name: "Kaito Mori", Age: 25, Position: "AMC, MC", Passing: 15, Vision: 17, Technique: 16, Flair: 16, Decisions: 14, OffTheBall: 13, Finishing: 12, Composure: 14 },
  { Name: "Benji Walsh", Age: 26, Position: "ST", Finishing: 16, OffTheBall: 16, Pace: 14, Acceleration: 14, Heading: 12, Strength: 13, Composure: 15, WorkRate: 13 },
  { Name: "Rafa Mendes", Age: 20, Position: "ST, AML", Finishing: 14, Dribbling: 15, Pace: 16, Acceleration: 16, OffTheBall: 14, Technique: 14, Composure: 12, Flair: 14 },
  { Name: "Owen Price", Age: 30, Position: "MR, AMR", Crossing: 16, Passing: 13, WorkRate: 15, Stamina: 14, Pace: 12, OffTheBall: 13, Teamwork: 15, Tackling: 11 },
  { Name: "Ivan Petrov", Age: 19, Position: "DM, DC", Tackling: 13, Marking: 13, Positioning: 14, Passing: 12, Decisions: 13, Strength: 14, Teamwork: 14, Pace: 11 }
];

const sampleTransferPlayers = [
  { Name: "Theo Caron", Age: 23, Position: "DR, WBR", Tackling: 14, Marking: 13, Crossing: 16, Pace: 16, Stamina: 17, WorkRate: 16, Decisions: 13, Passing: 13 },
  { Name: "Mateusz Zielinski", Age: 24, Position: "DC", Tackling: 16, Marking: 16, Heading: 15, Strength: 15, Pace: 14, Positioning: 16, Passing: 13, Decisions: 15 },
  { Name: "Iker Lasa", Age: 22, Position: "MC, DM", Passing: 16, Vision: 15, Technique: 16, Decisions: 15, Teamwork: 15, WorkRate: 15, Tackling: 13 },
  { Name: "Noah Martins", Age: 21, Position: "AML, AMR", Dribbling: 17, Pace: 17, Acceleration: 16, Crossing: 14, OffTheBall: 15, Finishing: 14, Flair: 16, Technique: 15 },
  { Name: "Felix Brandt", Age: 25, Position: "ST", Finishing: 17, OffTheBall: 17, Pace: 15, Acceleration: 15, Heading: 14, Strength: 14, Composure: 16, WorkRate: 14 }
];

const fmAttributeColumns = [
  "Name", "Age", "Position", "Club", "Nationality", "Value", "Wage",
  "Corners", "Crossing", "Dribbling", "Finishing", "First Touch", "Free Kick Taking",
  "Heading", "Long Shots", "Long Throws", "Marking", "Passing", "Penalty Taking",
  "Tackling", "Technique", "Aggression", "Anticipation", "Bravery", "Composure",
  "Concentration", "Decisions", "Determination", "Flair", "Leadership", "Off The Ball",
  "Positioning", "Teamwork", "Vision", "Work Rate", "Acceleration", "Agility",
  "Balance", "Jumping Reach", "Natural Fitness", "Pace", "Stamina", "Strength",
  "Aerial Reach", "Command Of Area", "Communication", "Eccentricity", "Handling",
  "Kicking", "One On Ones", "Reflexes", "Rushing Out", "Throwing"
];

const shortlistColumns = [
  ...fmAttributeColumns,
  "Personality", "Media Description", "Scout Recommendation", "Pros", "Cons",
  "Transfer Status", "Contract Expires", "Asking Price"
];

const tacticCaptureColumns = [
  "Slot", "In Possession X", "In Possession Y", "In Possession Position", "In Possession Role", "Out Of Possession X", "Out Of Possession Y", "Out Of Possession Position", "Out Of Possession Role", "Player", "Notes"
];

const defaultTacticSlots = [
  { ipPosition: "GK", oopPosition: "GK", ipRole: "Ball-Playing Goalkeeper", ipDuty: "Default", oopRole: "Sweeper Keeper", oopDuty: "Default", ipX: 50, ipY: 91, oopX: 50, oopY: 91 },
  { ipPosition: "DR", oopPosition: "DR", ipRole: "Wing-Back", ipDuty: "Default", oopRole: "Pressing Full-Back", oopDuty: "Default", ipX: 82, ipY: 72, oopX: 82, oopY: 72 },
  { ipPosition: "DC", oopPosition: "DC", ipRole: "Ball-Playing Centre-Back", ipDuty: "Default", oopRole: "Covering Centre-Back", oopDuty: "Default", ipX: 62, ipY: 76, oopX: 62, oopY: 76 },
  { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", ipDuty: "Default", oopRole: "Stopping Centre-Back", oopDuty: "Default", ipX: 38, ipY: 76, oopX: 38, oopY: 76 },
  { ipPosition: "DL", oopPosition: "DL", ipRole: "Wing-Back", ipDuty: "Default", oopRole: "Pressing Full-Back", oopDuty: "Default", ipX: 18, ipY: 72, oopX: 18, oopY: 72 },
  { ipPosition: "DM", oopPosition: "DM", ipRole: "Defensive Midfielder", ipDuty: "Default", oopRole: "Screening Defensive Midfielder", oopDuty: "Default", ipX: 50, ipY: 62, oopX: 50, oopY: 62 },
  { ipPosition: "MC", oopPosition: "MC", ipRole: "Box-to-Box Midfielder", ipDuty: "Default", oopRole: "Pressing Central Midfielder", oopDuty: "Default", ipX: 38, ipY: 48, oopX: 38, oopY: 48 },
  { ipPosition: "MC", oopPosition: "MC", ipRole: "Advanced Playmaker", ipDuty: "Default", oopRole: "Screening Central Midfielder", oopDuty: "Default", ipX: 62, ipY: 48, oopX: 62, oopY: 48 },
  { ipPosition: "AMR", oopPosition: "MR", ipRole: "Inside Forward", ipDuty: "Default", oopRole: "Tracking Winger", oopDuty: "Default", ipX: 78, ipY: 28, oopX: 82, oopY: 43 },
  { ipPosition: "AML", oopPosition: "ML", ipRole: "Inside Forward", ipDuty: "Default", oopRole: "Tracking Winger", oopDuty: "Default", ipX: 22, ipY: 28, oopX: 18, oopY: 43 },
  { ipPosition: "ST", oopPosition: "ST", ipRole: "Channel Forward", ipDuty: "Default", oopRole: "Splitting Outlet Centre Forward", oopDuty: "Default", ipX: 50, ipY: 16, oopX: 50, oopY: 16 }
];

const tacticTemplates = [
  {
    id: "433-gegenpress",
    name: "4-3-3 High Press",
    style: "Aggressive press with wide forwards and a midfield engine.",
    researchBias: 88,
    traits: { press: 0.9, creativity: 0.62, defence: 0.72, width: 0.82 },
    slots: [
      { ipPosition: "GK", oopPosition: "GK", ipRole: "Ball-Playing Goalkeeper", oopRole: "Sweeper Keeper", ipX: 50, ipY: 91, oopX: 50, oopY: 91 },
      { ipPosition: "DR", oopPosition: "DR", ipRole: "Wing-Back", oopRole: "Pressing Full-Back", ipX: 82, ipY: 72, oopX: 82, oopY: 72 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Ball-Playing Centre-Back", oopRole: "Covering Centre-Back", ipX: 62, ipY: 76, oopX: 62, oopY: 76 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", oopRole: "Stopping Centre-Back", ipX: 38, ipY: 76, oopX: 38, oopY: 76 },
      { ipPosition: "DL", oopPosition: "DL", ipRole: "Wing-Back", oopRole: "Pressing Full-Back", ipX: 18, ipY: 72, oopX: 18, oopY: 72 },
      { ipPosition: "DM", oopPosition: "DM", ipRole: "Defensive Midfielder", oopRole: "Screening Defensive Midfielder", ipX: 50, ipY: 62, oopX: 50, oopY: 62 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Box-to-Box Midfielder", oopRole: "Pressing Central Midfielder", ipX: 37, ipY: 48, oopX: 37, oopY: 48 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Advanced Playmaker", oopRole: "Screening Central Midfielder", ipX: 63, ipY: 48, oopX: 63, oopY: 48 },
      { ipPosition: "AMR", oopPosition: "MR", ipRole: "Inside Forward", oopRole: "Tracking Winger", ipX: 78, ipY: 28, oopX: 82, oopY: 43 },
      { ipPosition: "AML", oopPosition: "ML", ipRole: "Inside Forward", oopRole: "Tracking Winger", ipX: 22, ipY: 28, oopX: 18, oopY: 43 },
      { ipPosition: "ST", oopPosition: "ST", ipRole: "Channel Forward", oopRole: "Splitting Outlet Centre Forward", ipX: 50, ipY: 16, oopX: 50, oopY: 16 }
    ]
  },
  {
    id: "4231-press-control",
    name: "4-2-3-1 Press Control",
    style: "Reliable modern shape: double pivot, AM creator and aggressive wide threats.",
    researchBias: 86,
    traits: { press: 0.78, creativity: 0.78, defence: 0.68, width: 0.74 },
    slots: [
      { ipPosition: "GK", oopPosition: "GK", ipRole: "Ball-Playing Goalkeeper", oopRole: "Sweeper Keeper", ipX: 50, ipY: 91, oopX: 50, oopY: 91 },
      { ipPosition: "DR", oopPosition: "DR", ipRole: "Full-Back", oopRole: "Holding Full-Back", ipX: 82, ipY: 72, oopX: 82, oopY: 72 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Ball-Playing Centre-Back", oopRole: "Covering Centre-Back", ipX: 62, ipY: 76, oopX: 62, oopY: 76 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", oopRole: "Stopping Centre-Back", ipX: 38, ipY: 76, oopX: 38, oopY: 76 },
      { ipPosition: "DL", oopPosition: "DL", ipRole: "Wing-Back", oopRole: "Pressing Full-Back", ipX: 18, ipY: 72, oopX: 18, oopY: 72 },
      { ipPosition: "DM", oopPosition: "DM", ipRole: "Defensive Midfielder", oopRole: "Screening Defensive Midfielder", ipX: 40, ipY: 61, oopX: 40, oopY: 61 },
      { ipPosition: "DM", oopPosition: "DM", ipRole: "Deep-Lying Playmaker", oopRole: "Dropping Defensive Midfielder", ipX: 60, ipY: 61, oopX: 60, oopY: 61 },
      { ipPosition: "AMC", oopPosition: "AMC", ipRole: "Attacking Midfielder", oopRole: "Central Outlet Attacking Midfielder", ipX: 50, ipY: 32, oopX: 50, oopY: 32 },
      { ipPosition: "AMR", oopPosition: "MR", ipRole: "Inside Forward", oopRole: "Tracking Winger", ipX: 78, ipY: 29, oopX: 82, oopY: 43 },
      { ipPosition: "AML", oopPosition: "ML", ipRole: "Winger", oopRole: "Wide Outlet Winger", ipX: 22, ipY: 29, oopX: 18, oopY: 43 },
      { ipPosition: "ST", oopPosition: "ST", ipRole: "Centre Forward", oopRole: "Central Outlet Centre Forward", ipX: 50, ipY: 16, oopX: 50, oopY: 16 }
    ]
  },
  {
    id: "3421-overload",
    name: "3-4-2-1 AM Overload",
    style: "Back three security with wing-back width and two creators behind the striker.",
    researchBias: 82,
    traits: { press: 0.76, creativity: 0.86, defence: 0.76, width: 0.88 },
    slots: [
      { ipPosition: "GK", oopPosition: "GK", ipRole: "Ball-Playing Goalkeeper", oopRole: "Line-Holding Keeper", ipX: 50, ipY: 91, oopX: 50, oopY: 91 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Wide Centre-Back", oopRole: "Covering Wide Centre-Back", ipX: 68, ipY: 76, oopX: 68, oopY: 76 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Ball-Playing Centre-Back", oopRole: "Covering Centre-Back", ipX: 50, ipY: 78, oopX: 50, oopY: 78 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", oopRole: "Stopping Centre-Back", ipX: 32, ipY: 76, oopX: 32, oopY: 76 },
      { ipPosition: "WBR", oopPosition: "WBR", ipRole: "Advanced Wing-Back", oopRole: "Pressing Wing-Back", ipX: 86, ipY: 54, oopX: 86, oopY: 54 },
      { ipPosition: "WBL", oopPosition: "WBL", ipRole: "Advanced Wing-Back", oopRole: "Pressing Wing-Back", ipX: 14, ipY: 54, oopX: 14, oopY: 54 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Box-to-Box Midfielder", oopRole: "Pressing Central Midfielder", ipX: 40, ipY: 48, oopX: 40, oopY: 48 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Midfield Playmaker", oopRole: "Screening Central Midfielder", ipX: 60, ipY: 48, oopX: 60, oopY: 48 },
      { ipPosition: "AMC", oopPosition: "AMC", ipRole: "Free Role", oopRole: "Central Outlet Attacking Midfielder", ipX: 40, ipY: 32, oopX: 40, oopY: 32 },
      { ipPosition: "AMC", oopPosition: "AMC", ipRole: "Second Striker", oopRole: "Splitting Outlet Attacking Midfielder", ipX: 60, ipY: 32, oopX: 60, oopY: 32 },
      { ipPosition: "ST", oopPosition: "ST", ipRole: "Channel Forward", oopRole: "Tracking Centre Forward", ipX: 50, ipY: 16, oopX: 50, oopY: 16 }
    ]
  },
  {
    id: "442-compact",
    name: "4-4-2 Compact Press",
    style: "Simple, stable and wide: two banks, two forwards, strong coverage.",
    researchBias: 76,
    traits: { press: 0.68, creativity: 0.48, defence: 0.84, width: 0.72 },
    slots: [
      { ipPosition: "GK", oopPosition: "GK", ipRole: "Goalkeeper", oopRole: "Line-Holding Keeper", ipX: 50, ipY: 91, oopX: 50, oopY: 91 },
      { ipPosition: "DR", oopPosition: "DR", ipRole: "Full-Back", oopRole: "Holding Full-Back", ipX: 82, ipY: 72, oopX: 82, oopY: 72 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", oopRole: "Stopping Centre-Back", ipX: 62, ipY: 76, oopX: 62, oopY: 76 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", oopRole: "Covering Centre-Back", ipX: 38, ipY: 76, oopX: 38, oopY: 76 },
      { ipPosition: "DL", oopPosition: "DL", ipRole: "Full-Back", oopRole: "Holding Full-Back", ipX: 18, ipY: 72, oopX: 18, oopY: 72 },
      { ipPosition: "MR", oopPosition: "MR", ipRole: "Winger", oopRole: "Tracking Wide Midfielder", ipX: 82, ipY: 43, oopX: 82, oopY: 43 },
      { ipPosition: "ML", oopPosition: "ML", ipRole: "Wide Midfielder", oopRole: "Tracking Wide Midfielder", ipX: 18, ipY: 43, oopX: 18, oopY: 43 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Box-to-Box Midfielder", oopRole: "Pressing Central Midfielder", ipX: 40, ipY: 48, oopX: 40, oopY: 48 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Central Midfielder", oopRole: "Screening Central Midfielder", ipX: 60, ipY: 48, oopX: 60, oopY: 48 },
      { ipPosition: "ST", oopPosition: "ST", ipRole: "Target Forward", oopRole: "Central Outlet Centre Forward", ipX: 42, ipY: 16, oopX: 42, oopY: 16 },
      { ipPosition: "ST", oopPosition: "ST", ipRole: "Channel Forward", oopRole: "Splitting Outlet Centre Forward", ipX: 58, ipY: 16, oopX: 58, oopY: 16 }
    ]
  },
  {
    id: "strikerless-am",
    name: "Strikerless AM Swarm",
    style: "Experimental FM-meta style: overloads the AM line and presses from the front.",
    researchBias: 80,
    traits: { press: 0.92, creativity: 0.9, defence: 0.46, width: 0.64 },
    slots: [
      { ipPosition: "GK", oopPosition: "GK", ipRole: "Ball-Playing Goalkeeper", oopRole: "Sweeper Keeper", ipX: 50, ipY: 91, oopX: 50, oopY: 91 },
      { ipPosition: "DR", oopPosition: "DR", ipRole: "Wing-Back", oopRole: "Pressing Full-Back", ipX: 82, ipY: 72, oopX: 82, oopY: 72 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Ball-Playing Centre-Back", oopRole: "Covering Centre-Back", ipX: 62, ipY: 76, oopX: 62, oopY: 76 },
      { ipPosition: "DC", oopPosition: "DC", ipRole: "Centre-Back", oopRole: "Stopping Centre-Back", ipX: 38, ipY: 76, oopX: 38, oopY: 76 },
      { ipPosition: "DL", oopPosition: "DL", ipRole: "Wing-Back", oopRole: "Pressing Full-Back", ipX: 18, ipY: 72, oopX: 18, oopY: 72 },
      { ipPosition: "DM", oopPosition: "DM", ipRole: "Defensive Midfielder", oopRole: "Screening Defensive Midfielder", ipX: 50, ipY: 62, oopX: 50, oopY: 62 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Box-to-Box Playmaker", oopRole: "Pressing Central Midfielder", ipX: 40, ipY: 48, oopX: 40, oopY: 48 },
      { ipPosition: "MC", oopPosition: "MC", ipRole: "Advanced Playmaker", oopRole: "Wide Covering Central Midfielder", ipX: 60, ipY: 48, oopX: 60, oopY: 48 },
      { ipPosition: "AMC", oopPosition: "AMC", ipRole: "Free Role", oopRole: "Central Outlet Attacking Midfielder", ipX: 35, ipY: 32, oopX: 35, oopY: 32 },
      { ipPosition: "AMC", oopPosition: "AMC", ipRole: "Second Striker", oopRole: "Splitting Outlet Attacking Midfielder", ipX: 50, ipY: 31, oopX: 50, oopY: 31 },
      { ipPosition: "AMC", oopPosition: "AMC", ipRole: "Channel Midfielder", oopRole: "Tracking Attacking Midfielder", ipX: 65, ipY: 32, oopX: 65, oopY: 32 }
    ]
  }
].map((template) => ({
  ...template,
  slots: template.slots.map((slot) => normaliseTemplateSlot(slot))
}));

const tacticLibrary = [
  {
    name: "FM-Arena FM26 Tested Tactics",
    source: "FM-Arena",
    url: "https://fm-arena.com/tables/",
    templateId: "strikerless-am",
    note: "Use when your squad has elite AM depth, pace and pressing legs."
  },
  {
    name: "FM Scout FM26 Tactics Index",
    source: "FM Scout",
    url: "https://www.fmscout.com/f-fm26-tactics-index.html",
    templateId: "433-gegenpress",
    note: "Best for squads with wide forwards, athletic midfielders and pressing full-backs."
  },
  {
    name: "FM Base FM26 Tactics",
    source: "FM Base",
    url: "https://fm-base.co.uk/resources/categories/fm26-tactics.28/",
    templateId: "4231-press-control",
    note: "Good broad match for users who want a safer plug-and-play shape."
  },
  {
    name: "SortitoutSI FM26 Tactics",
    source: "SortitoutSI",
    url: "https://sortitoutsi.net/football-manager-2026-downloads/type/tactic?sort=downloads",
    templateId: "3421-overload",
    note: "Look here if your squad suits wing-backs and multiple attacking midfielders."
  },
  {
    name: "FM Scout Compact/Underdog Tactics",
    source: "FM Scout",
    url: "https://www.fmscout.com/c-fm26-tactics.html",
    templateId: "442-compact",
    note: "Useful for saves with limited technical quality but good defenders and workers."
  }
];

const ipRoleOptionsByPosition = {
  GK: ["Goalkeeper", "Ball-Playing Goalkeeper", "No-Nonsense Goalkeeper"],
  DC: ["Centre-Back", "Ball-Playing Centre-Back", "No-Nonsense Centre-Back", "Wide Centre-Back", "Advanced Centre-Back", "Overlapping Centre-Back"],
  DR: ["Full-Back", "Inside Full-Back", "Wing-Back"],
  DL: ["Full-Back", "Inside Full-Back", "Wing-Back"],
  WBR: ["Inside Wing-Back", "Playmaking Wing-Back", "Wing-Back", "Advanced Wing-Back"],
  WBL: ["Inside Wing-Back", "Playmaking Wing-Back", "Wing-Back", "Advanced Wing-Back"],
  DM: ["Defensive Midfielder", "Box-to-Box Midfielder", "Box-to-Box Playmaker", "Deep-Lying Playmaker", "Half-Back"],
  MC: ["Central Midfielder", "Advanced Playmaker", "Midfield Playmaker", "Wide Central Midfielder", "Box-to-Box Midfielder"],
  MR: ["Wide Midfielder", "Inside Winger", "Playmaking Winger", "Winger"],
  ML: ["Wide Midfielder", "Inside Winger", "Playmaking Winger", "Winger"],
  AMR: ["Wide Forward", "Inside Forward", "Winger", "Inside Winger"],
  AML: ["Wide Forward", "Inside Forward", "Winger", "Inside Winger"],
  AMC: ["Attacking Midfielder", "Channel Midfielder", "Free Role", "Second Striker", "Advanced Playmaker"],
  ST: ["Centre Forward", "Channel Forward", "Deep-Lying Forward", "False Nine", "Poacher", "Target Forward"]
};

const oopRoleOptionsByPosition = {
  GK: ["Line-Holding Keeper", "Sweeper Keeper"],
  DC: ["Covering Centre-Back", "Stopping Centre-Back", "Covering Wide Centre-Back", "Stopping Wide Centre-Back"],
  DR: ["Holding Full-Back", "Pressing Full-Back"],
  DL: ["Holding Full-Back", "Pressing Full-Back"],
  WBR: ["Holding Wing-Back", "Pressing Wing-Back"],
  WBL: ["Holding Wing-Back", "Pressing Wing-Back"],
  DM: ["Dropping Defensive Midfielder", "Pressing Defensive Midfielder", "Screening Defensive Midfielder", "Wide Covering Defensive Midfielder"],
  MC: ["Pressing Central Midfielder", "Screening Central Midfielder", "Wide Covering Central Midfielder"],
  MR: ["Tracking Wide Midfielder", "Wide Outlet Wide Midfielder", "Tracking Winger", "Wide Outlet Winger"],
  ML: ["Tracking Wide Midfielder", "Wide Outlet Wide Midfielder", "Tracking Winger", "Wide Outlet Winger"],
  AMR: ["Inside Outlet Winger", "Tracking Winger", "Wide Outlet Winger"],
  AML: ["Inside Outlet Winger", "Tracking Winger", "Wide Outlet Winger"],
  AMC: ["Central Outlet Attacking Midfielder", "Splitting Outlet Attacking Midfielder", "Tracking Attacking Midfielder"],
  ST: ["Central Outlet Centre Forward", "Splitting Outlet Centre Forward", "Tracking Centre Forward"]
};

const roleOptionsByPosition = ipRoleOptionsByPosition;

const roleDutyOptions = {
  "Goalkeeper": ["Defend"],
  "Sweeper Keeper": ["Defend", "Support", "Attack"],
  "Central Defender": ["Defend", "Stopper", "Cover"],
  "Centre-Back": ["Defend", "Stopper", "Cover"],
  "Ball-Playing Defender": ["Defend", "Stopper", "Cover"],
  "Ball-Playing Centre-Back": ["Defend", "Stopper", "Cover"],
  "No-Nonsense Centre-Back": ["Defend", "Stopper", "Cover"],
  "Wide Centre-Back": ["Defend", "Support", "Attack"],
  "Libero": ["Support", "Attack"],
  "Full-Back": ["Defend", "Support", "Attack"],
  "Holding Full-Back": ["Defend"],
  "Wing-Back": ["Defend", "Support", "Attack"],
  "Complete Wing-Back": ["Support", "Attack"],
  "Inverted Full-Back": ["Defend", "Support"],
  "Inverted Wing-Back": ["Defend", "Support"],
  "Anchor": ["Defend"],
  "Holding Midfielder": ["Defend", "Support"],
  "Defensive Midfielder": ["Defend", "Support"],
  "Ball-Winning Midfielder": ["Defend", "Support"],
  "Deep-Lying Playmaker": ["Defend", "Support"],
  "Regista": ["Support"],
  "Segundo Volante": ["Support", "Attack"],
  "Roaming Playmaker": ["Support"],
  "Box-to-Box Midfielder": ["Support"],
  "Central Midfielder": ["Defend", "Support", "Attack"],
  "Midfielder": ["Defend", "Support", "Attack"],
  "Carrilero": ["Support"],
  "Mezzala": ["Support", "Attack"],
  "Advanced Playmaker": ["Support", "Attack"],
  "Attacking Midfielder": ["Support", "Attack"],
  "Pressing Attacking Midfielder": ["Support", "Attack"],
  "Shadow Striker": ["Attack"],
  "Enganche": ["Support"],
  "Trequartista": ["Attack"],
  "Winger": ["Support", "Attack"],
  "Wide Midfielder": ["Defend", "Support", "Attack"],
  "Defensive Winger": ["Defend", "Support"],
  "Pressing Winger": ["Defend", "Support", "Attack"],
  "Wide Forward": ["Support", "Attack"],
  "Inside Forward": ["Support", "Attack"],
  "Inverted Winger": ["Support", "Attack"],
  "Raumdeuter": ["Attack"],
  "Centre Forward": ["Support", "Attack"],
  "Pressing Forward": ["Defend", "Support", "Attack"],
  "Advanced Forward": ["Attack"],
  "Poacher": ["Attack"],
  "Deep-Lying Forward": ["Support", "Attack"],
  "False Nine": ["Support"],
  "Target Forward": ["Support", "Attack"],
  "Complete Forward": ["Support", "Attack"]
};

const roleAttributeProfiles = {
  "Goalkeeper": {
    Defend: {
      key: ["Handling", "Reflexes", "Positioning", "Decisions"],
      preferred: ["Kicking", "Composure", "Communication", "AerialReach"]
    }
  },
  "Sweeper Keeper": {
    Defend: {
      key: ["Reflexes", "Handling", "OneOnOnes", "Decisions"],
      preferred: ["Kicking", "Passing", "Composure", "RushingOut"]
    },
    Support: {
      key: ["Reflexes", "Kicking", "Passing", "Decisions"],
      preferred: ["Handling", "Composure", "RushingOut", "FirstTouch"]
    },
    Attack: {
      key: ["Kicking", "Passing", "Decisions", "RushingOut"],
      preferred: ["Reflexes", "Composure", "Pace", "FirstTouch"]
    }
  },
  "Central Defender": {
    Defend: {
      key: ["Tackling", "Marking", "Heading", "Positioning"],
      preferred: ["Strength", "Concentration", "Decisions", "Bravery"]
    },
    Stopper: {
      key: ["Tackling", "Aggression", "Bravery", "Heading"],
      preferred: ["Strength", "Marking", "Positioning", "Concentration"]
    },
    Cover: {
      key: ["Positioning", "Pace", "Acceleration", "Anticipation"],
      preferred: ["Marking", "Tackling", "Decisions", "Concentration"]
    }
  },
  "Ball Playing Defender": {
    Defend: {
      key: ["Tackling", "Marking", "Positioning", "Passing"],
      preferred: ["Technique", "Composure", "Decisions", "Vision"]
    },
    Stopper: {
      key: ["Tackling", "Aggression", "Passing", "Bravery"],
      preferred: ["Marking", "Heading", "Composure", "Decisions"]
    },
    Cover: {
      key: ["Positioning", "Pace", "Passing", "Decisions"],
      preferred: ["Marking", "Tackling", "Technique", "Composure"]
    }
  },
  "Full Back": {
    Defend: {
      key: ["Tackling", "Marking", "Positioning", "WorkRate"],
      preferred: ["Pace", "Stamina", "Crossing", "Teamwork"]
    },
    Support: {
      key: ["Crossing", "WorkRate", "Stamina", "Positioning"],
      preferred: ["Tackling", "Passing", "Pace", "Teamwork"]
    },
    Attack: {
      key: ["Crossing", "Pace", "Stamina", "OffTheBall"],
      preferred: ["Dribbling", "WorkRate", "Passing", "Tackling"]
    }
  },
  "Wing Back": {
    Defend: {
      key: ["Tackling", "WorkRate", "Stamina", "Positioning"],
      preferred: ["Crossing", "Pace", "Marking", "Teamwork"]
    },
    Support: {
      key: ["Crossing", "Pace", "Stamina", "WorkRate"],
      preferred: ["Dribbling", "Passing", "OffTheBall", "Tackling"]
    },
    Attack: {
      key: ["Crossing", "Dribbling", "Pace", "Acceleration"],
      preferred: ["Stamina", "OffTheBall", "WorkRate", "Technique"]
    }
  },
  "Defensive Midfielder": {
    Defend: {
      key: ["Tackling", "Positioning", "Teamwork", "Decisions"],
      preferred: ["Marking", "WorkRate", "Strength", "Passing"]
    },
    Support: {
      key: ["Passing", "Decisions", "Teamwork", "Positioning"],
      preferred: ["Tackling", "WorkRate", "Technique", "Composure"]
    }
  },
  "Deep Lying Playmaker": {
    Defend: {
      key: ["Passing", "Vision", "Decisions", "Positioning"],
      preferred: ["Tackling", "Teamwork", "Technique", "Composure"]
    },
    Support: {
      key: ["Passing", "Vision", "Technique", "Decisions"],
      preferred: ["Composure", "Teamwork", "FirstTouch", "WorkRate"]
    }
  },
  "Advanced Playmaker": {
    Support: {
      key: ["Passing", "Vision", "Technique", "Decisions"],
      preferred: ["Composure", "Flair", "FirstTouch", "Teamwork"]
    },
    Attack: {
      key: ["Passing", "Vision", "Technique", "Flair"],
      preferred: ["Decisions", "OffTheBall", "Dribbling", "Composure"]
    }
  },
  "Box To Box Midfielder": {
    Support: {
      key: ["WorkRate", "Stamina", "Teamwork", "OffTheBall"],
      preferred: ["Passing", "Tackling", "Decisions", "Pace"]
    }
  },
  "Inside Forward": {
    Support: {
      key: ["Dribbling", "OffTheBall", "Passing", "Technique"],
      preferred: ["Pace", "Acceleration", "Finishing", "Vision"]
    },
    Attack: {
      key: ["Dribbling", "Finishing", "OffTheBall", "Acceleration"],
      preferred: ["Pace", "Technique", "Flair", "Composure"]
    }
  },
  "Winger": {
    Support: {
      key: ["Crossing", "Dribbling", "Pace", "WorkRate"],
      preferred: ["Acceleration", "Passing", "Technique", "OffTheBall"]
    },
    Attack: {
      key: ["Crossing", "Dribbling", "Pace", "Acceleration"],
      preferred: ["OffTheBall", "Flair", "Technique", "Finishing"]
    }
  },
  "Advanced Forward": {
    Attack: {
      key: ["OffTheBall", "Acceleration", "Composure", "Finishing"],
      preferred: ["Pace", "Dribbling", "Technique", "Anticipation"]
    }
  },
  "Poacher": {
    Attack: {
      key: ["OffTheBall", "Acceleration", "Composure", "Finishing"],
      preferred: ["Anticipation", "Pace", "Technique", "FirstTouch"]
    }
  },
  "Pressing Forward": {
    Defend: {
      key: ["WorkRate", "Stamina", "Teamwork", "Aggression"],
      preferred: ["Pace", "Tackling", "OffTheBall", "Strength"]
    },
    Support: {
      key: ["WorkRate", "Teamwork", "Passing", "OffTheBall"],
      preferred: ["Stamina", "Finishing", "Strength", "Aggression"]
    },
    Attack: {
      key: ["WorkRate", "OffTheBall", "Finishing", "Pace"],
      preferred: ["Stamina", "Acceleration", "Teamwork", "Composure"]
    }
  },
  "Target Forward": {
    Support: {
      key: ["Heading", "Strength", "Teamwork", "Passing"],
      preferred: ["Bravery", "OffTheBall", "FirstTouch", "Composure"]
    },
    Attack: {
      key: ["Heading", "Strength", "Finishing", "OffTheBall"],
      preferred: ["Bravery", "Composure", "Teamwork", "FirstTouch"]
    }
  },
  "Complete Forward": {
    Support: {
      key: ["Technique", "Passing", "OffTheBall", "Teamwork"],
      preferred: ["Finishing", "Strength", "Dribbling", "Composure"]
    },
    Attack: {
      key: ["Finishing", "OffTheBall", "Technique", "Composure"],
      preferred: ["Pace", "Strength", "Dribbling", "Heading"]
    }
  }
};

const snapZones = {
  GK: [{ x: 50, y: 91 }],
  DC: [{ x: 36, y: 76 }, { x: 50, y: 78 }, { x: 64, y: 76 }],
  DR: [{ x: 82, y: 72 }],
  DL: [{ x: 18, y: 72 }],
  WBR: [{ x: 86, y: 54 }],
  WBL: [{ x: 14, y: 54 }],
  DM: [{ x: 38, y: 61 }, { x: 50, y: 61 }, { x: 62, y: 61 }],
  MC: [{ x: 35, y: 48 }, { x: 50, y: 48 }, { x: 65, y: 48 }],
  MR: [{ x: 82, y: 43 }],
  ML: [{ x: 18, y: 43 }],
  AMR: [{ x: 78, y: 29 }],
  AML: [{ x: 22, y: 29 }],
  AMC: [{ x: 40, y: 32 }, { x: 50, y: 32 }, { x: 60, y: 32 }],
  ST: [{ x: 42, y: 16 }, { x: 50, y: 15 }, { x: 58, y: 16 }]
};

const roleWeights = {
  "Goalkeeper": { Handling: 1.4, Reflexes: 1.4, Decisions: 1, Composure: 0.8, Kicking: 0.6 },
  "Sweeper Keeper": { Reflexes: 1.1, Handling: 1, Kicking: 1.1, Passing: 0.8, Decisions: 1, Composure: 0.8, Pace: 0.4 },
  "Central Defender": { Tackling: 1.3, Marking: 1.2, Heading: 1.1, Positioning: 1.1, Strength: 0.9, Decisions: 0.7 },
  "Ball Playing Defender": { Tackling: 1, Marking: 0.9, Positioning: 0.9, Passing: 1.1, Decisions: 1, Technique: 0.8, Composure: 0.9 },
  "No-Nonsense Centre Back": { Tackling: 1.2, Marking: 1.2, Heading: 1.2, Strength: 1, Positioning: 1, Bravery: 0.9 },
  "Wide Centre Back": { Tackling: 1, Marking: 0.9, Pace: 1, Passing: 0.8, Positioning: 0.8, Crossing: 0.5, Stamina: 0.6 },
  "Libero": { Passing: 1.2, Technique: 1, Decisions: 1, Positioning: 0.9, Tackling: 0.8, Pace: 0.7, Vision: 0.8 },
  "Full Back": { Tackling: 1, Marking: 0.9, Crossing: 0.9, Pace: 0.9, Stamina: 1, WorkRate: 0.8, Positioning: 0.8 },
  "Wing Back": { Crossing: 1.1, Pace: 1.1, Stamina: 1.1, WorkRate: 1, Tackling: 0.7, OffTheBall: 0.8, Dribbling: 0.7 },
  "Complete Wing Back": { Crossing: 1.1, Pace: 1.1, Stamina: 1.1, WorkRate: 1, Dribbling: 0.9, Passing: 0.7, Tackling: 0.7 },
  "Inverted Wing Back": { Passing: 1, Decisions: 1, Positioning: 0.9, Tackling: 0.8, Teamwork: 0.8, Stamina: 0.8, WorkRate: 0.8 },
  "Anchor / DM": { Tackling: 1.2, Positioning: 1.3, Marking: 1, Teamwork: 1, Strength: 0.8, Decisions: 0.9 },
  "Defensive Midfielder": { Tackling: 1.2, Positioning: 1.1, Passing: 0.8, Teamwork: 1, WorkRate: 0.9, Decisions: 1 },
  "Ball Winner": { Tackling: 1.3, WorkRate: 1.2, Stamina: 1.1, Aggression: 1, Teamwork: 0.8, Positioning: 0.8 },
  "Deep Lying Playmaker": { Passing: 1.4, Vision: 1.2, Decisions: 1.1, Technique: 1, Composure: 0.9, Teamwork: 0.7 },
  "Regista": { Passing: 1.3, Vision: 1.3, Technique: 1.1, Flair: 0.9, Decisions: 1, Composure: 0.7 },
  "Segundo Volante": { WorkRate: 1, Stamina: 1, Tackling: 0.9, Passing: 0.8, OffTheBall: 1, Finishing: 0.7, Pace: 0.7 },
  "Roaming Playmaker": { Passing: 1.2, Vision: 1.2, Technique: 1, WorkRate: 0.9, Stamina: 0.9, Decisions: 1, Teamwork: 0.7 },
  "Box To Box Midfielder": { WorkRate: 1.2, Stamina: 1.2, Passing: 0.9, Tackling: 0.9, OffTheBall: 0.9, Decisions: 0.8, Pace: 0.5 },
  "Central Midfielder": { Passing: 1, Decisions: 1, Teamwork: 0.9, WorkRate: 0.8, Tackling: 0.8, OffTheBall: 0.7, Technique: 0.7 },
  "Carrilero": { Teamwork: 1.1, WorkRate: 1.1, Stamina: 1, Passing: 0.8, Tackling: 0.8, Positioning: 0.8, Decisions: 0.8 },
  "Mezzala": { Passing: 1, Vision: 1, Technique: 1, OffTheBall: 1.1, Dribbling: 0.9, Flair: 0.7, WorkRate: 0.7 },
  "Advanced Playmaker": { Passing: 1.4, Vision: 1.4, Technique: 1.1, Decisions: 1, Flair: 0.8, Composure: 0.8 },
  "Attacking Midfielder": { Passing: 1, Vision: 1.1, Technique: 1, OffTheBall: 1, Finishing: 0.8, Dribbling: 0.8, Flair: 0.8 },
  "Shadow Striker": { OffTheBall: 1.2, Finishing: 1.1, Acceleration: 0.9, Pace: 0.8, Composure: 0.9, WorkRate: 0.8, Anticipation: 0.9 },
  "Enganche": { Passing: 1.3, Vision: 1.3, Technique: 1.1, Flair: 1, Decisions: 0.9, Composure: 0.8 },
  "Trequartista": { Flair: 1.2, Technique: 1.1, Vision: 1.1, Passing: 1, Dribbling: 0.9, OffTheBall: 0.9, Finishing: 0.7 },
  "Winger": { Crossing: 1.3, Dribbling: 1.2, Pace: 1.1, Acceleration: 1, OffTheBall: 0.8, WorkRate: 0.6 },
  "Wide Midfielder": { Crossing: 1, Passing: 0.8, Teamwork: 0.8, WorkRate: 1, Stamina: 0.8, Tackling: 0.7, Positioning: 0.6 },
  "Defensive Winger": { WorkRate: 1.2, Stamina: 1, Tackling: 0.9, Crossing: 0.9, Pace: 0.8, Teamwork: 0.9, Positioning: 0.7 },
  "Inside Forward": { Dribbling: 1.2, Pace: 1.1, Acceleration: 1, Finishing: 1.1, OffTheBall: 1, Technique: 0.8, Flair: 0.8 },
  "Inverted Winger": { Dribbling: 1.2, Passing: 1, Vision: 0.9, Technique: 1, Pace: 0.9, Acceleration: 0.9, OffTheBall: 0.8 },
  "Raumdeuter": { OffTheBall: 1.4, Anticipation: 1.1, Finishing: 1, Composure: 0.8, Decisions: 0.8, Acceleration: 0.7 },
  "Pressing Forward": { WorkRate: 1.2, Stamina: 1, OffTheBall: 1, Finishing: 1, Pace: 0.9, Teamwork: 0.8, Aggression: 0.8 },
  "Advanced Forward": { Finishing: 1.3, OffTheBall: 1.2, Pace: 1, Acceleration: 0.9, Composure: 1, Dribbling: 0.6 },
  "Poacher": { Finishing: 1.4, OffTheBall: 1.2, Anticipation: 1, Composure: 1, Acceleration: 0.8 },
  "Deep Lying Forward": { Passing: 1, Vision: 1, Technique: 0.9, Strength: 0.8, OffTheBall: 0.8, Finishing: 0.8, Teamwork: 0.8 },
  "False Nine": { Passing: 1.1, Vision: 1.1, Technique: 1.1, Flair: 0.9, OffTheBall: 0.8, Finishing: 0.8, Decisions: 0.8 },
  "Target Forward": { Heading: 1.2, Strength: 1.2, Finishing: 0.9, OffTheBall: 0.8, Teamwork: 0.7, Bravery: 0.9 },
  "Complete Forward": { Finishing: 1, Heading: 0.8, Strength: 0.8, Passing: 0.8, Technique: 0.8, OffTheBall: 1, Pace: 0.8, Composure: 0.9 },
  "Target / Complete Forward": { Finishing: 1, Heading: 1, Strength: 1, OffTheBall: 0.9, Passing: 0.8, Composure: 0.8, Technique: 0.7 }
};

const phaseLabels = {
  ip: "In Possession",
  oop: "Out of Possession"
};

const phaseRoleAttributeProfiles = {
  ip: {
    "Goalkeeper": { key: ["Communication", "Handling", "Positioning", "Reflexes"], preferred: ["Concentration", "Decisions", "AerialReach", "Kicking", "OneOnOnes", "Throwing"] },
    "Sweeper Keeper": { key: ["FirstTouch", "Kicking", "Passing", "Anticipation", "Composure", "Decisions", "Positioning", "Reflexes"], preferred: ["Communication", "Handling", "RushingOut", "Vision", "Acceleration", "Pace"] },
    "Central Defender": { key: ["Heading", "Marking", "Tackling", "Positioning", "JumpingReach", "Strength"], preferred: ["Aggression", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Pace"] },
    "Ball-Playing Defender": { key: ["Heading", "Marking", "Passing", "Tackling", "Positioning", "JumpingReach", "Strength"], preferred: ["Technique", "Aggression", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Vision", "Pace"] },
    "No-Nonsense Centre-Back": { key: ["Heading", "Marking", "Tackling", "Bravery", "Positioning", "JumpingReach", "Strength"], preferred: ["Aggression", "Anticipation", "Concentration", "Decisions"] },
    "Wide Centre-Back": { key: ["Heading", "Marking", "Tackling", "Positioning", "JumpingReach", "Strength"], preferred: ["Crossing", "Dribbling", "Passing", "Technique", "Composure", "Decisions", "Pace", "Stamina"] },
    "Libero": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "Positioning", "Vision"], preferred: ["Dribbling", "Marking", "Tackling", "Anticipation", "Teamwork", "Acceleration", "Pace", "Stamina"] },
    "Full-Back": { key: ["Crossing", "Marking", "Tackling", "Positioning", "Teamwork", "WorkRate", "Pace", "Stamina"], preferred: ["Dribbling", "FirstTouch", "Passing", "Technique", "Anticipation", "Concentration", "Decisions"] },
    "Wing-Back": { key: ["Crossing", "Dribbling", "FirstTouch", "Technique", "OffTheBall", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"], preferred: ["Marking", "Tackling", "Anticipation", "Composure", "Concentration", "Decisions", "Flair", "Positioning", "Agility", "Balance"] },
    "Complete Wing-Back": { key: ["Crossing", "Dribbling", "FirstTouch", "Technique", "OffTheBall", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"], preferred: ["Marking", "Passing", "Tackling", "Anticipation", "Composure", "Decisions", "Flair", "Vision", "Agility", "Balance"] },
    "Inverted Full-Back": { key: ["Passing", "Tackling", "Composure", "Decisions", "Positioning", "Teamwork"], preferred: ["FirstTouch", "Marking", "Technique", "Anticipation", "Concentration", "Vision", "Stamina", "Strength"] },
    "Inverted Wing-Back": { key: ["FirstTouch", "Passing", "Tackling", "Technique", "Composure", "Decisions", "Teamwork", "WorkRate"], preferred: ["Crossing", "Dribbling", "Marking", "OffTheBall", "Positioning", "Vision", "Stamina"] },
    "Defensive Midfielder": { key: ["Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork", "WorkRate", "Stamina"], preferred: ["FirstTouch", "Marking", "Passing", "Aggression", "Composure", "Decisions", "Strength"] },
    "Anchor": { key: ["Marking", "Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork", "Strength"], preferred: ["Aggression", "Bravery", "Composure", "Decisions", "WorkRate"] },
    "Ball-Winning Midfielder": { key: ["Tackling", "Aggression", "Teamwork", "WorkRate", "Stamina"], preferred: ["Marking", "Passing", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Positioning", "Agility", "Pace", "Strength"] },
    "Deep-Lying Playmaker": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "Teamwork", "Vision"], preferred: ["Tackling", "Anticipation", "Positioning", "Balance"] },
    "Regista": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "Flair", "OffTheBall", "Teamwork", "Vision"], preferred: ["Dribbling", "LongShots", "Anticipation", "Balance"] },
    "Segundo Volante": { key: ["Passing", "Tackling", "OffTheBall", "Positioning", "WorkRate", "Acceleration", "Stamina"], preferred: ["Finishing", "FirstTouch", "LongShots", "Marking", "Anticipation", "Composure", "Decisions", "Pace", "Strength"] },
    "Central Midfielder": { key: ["FirstTouch", "Passing", "Decisions", "Teamwork"], preferred: ["Tackling", "Technique", "Composure", "OffTheBall", "Positioning", "WorkRate", "Stamina"] },
    "Box-to-Box Midfielder": { key: ["Passing", "Tackling", "OffTheBall", "Teamwork", "WorkRate", "Stamina"], preferred: ["Dribbling", "Finishing", "FirstTouch", "Technique", "Anticipation", "Composure", "Decisions", "Positioning", "Pace"] },
    "Advanced Playmaker": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision"], preferred: ["Dribbling", "Flair", "Agility"] },
    "Mezzala": { key: ["Passing", "Technique", "Decisions", "OffTheBall", "WorkRate"], preferred: ["Dribbling", "Finishing", "FirstTouch", "LongShots", "Composure", "Flair", "Vision", "Acceleration"] },
    "Winger": { key: ["Crossing", "Dribbling", "Technique", "OffTheBall", "Acceleration", "Pace"], preferred: ["FirstTouch", "Passing", "Anticipation", "Composure", "Flair", "WorkRate", "Agility", "Stamina"] },
    "Inside Forward": { key: ["Dribbling", "Finishing", "FirstTouch", "Technique", "OffTheBall", "Acceleration", "Pace"], preferred: ["LongShots", "Passing", "Anticipation", "Composure", "Flair", "Vision", "Agility", "Balance"] },
    "Inverted Winger": { key: ["Crossing", "Dribbling", "FirstTouch", "Passing", "Technique", "OffTheBall", "Acceleration", "Pace"], preferred: ["Finishing", "LongShots", "Anticipation", "Composure", "Flair", "Vision", "Agility"] },
    "Attacking Midfielder": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall"], preferred: ["Dribbling", "Finishing", "LongShots", "Anticipation", "Flair", "Vision", "Agility"] },
    "Shadow Striker": { key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Acceleration"], preferred: ["Dribbling", "Passing", "Technique", "Decisions", "WorkRate", "Pace", "Stamina"] },
    "Centre Forward": { key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Acceleration", "Pace"], preferred: ["Heading", "Technique", "WorkRate", "Agility", "Balance", "Stamina", "Strength"] },
    "Advanced Forward": { key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Acceleration", "Pace"], preferred: ["Dribbling", "Heading", "Technique", "WorkRate", "Agility", "Balance", "Stamina"] },
    "Pressing Forward": { key: ["Finishing", "FirstTouch", "Aggression", "Anticipation", "Bravery", "OffTheBall", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"], preferred: ["Composure", "Decisions", "Strength"] },
    "Poacher": { key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall"], preferred: ["Heading", "Technique", "Acceleration", "Pace"] },
    "Deep-Lying Forward": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork"], preferred: ["Finishing", "Anticipation", "Flair", "Vision", "Balance", "Strength"] },
    "False Nine": { key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision"], preferred: ["Dribbling", "Finishing", "Flair", "Acceleration", "Agility", "Balance"] },
    "Target Forward": { key: ["Heading", "Bravery", "Teamwork", "Balance", "JumpingReach", "Strength"], preferred: ["Finishing", "FirstTouch", "Aggression", "Anticipation", "Composure", "OffTheBall"] },
    "Complete Forward": { key: ["Dribbling", "Finishing", "FirstTouch", "Heading", "Technique", "Anticipation", "Composure", "OffTheBall", "Acceleration", "Pace", "Strength"], preferred: ["LongShots", "Passing", "Decisions", "Teamwork", "Vision", "WorkRate", "Agility", "Balance", "JumpingReach", "Stamina"] }
  },
  oop: {
    "Goalkeeper": { key: ["Communication", "Handling", "Positioning", "Reflexes"], preferred: ["Concentration", "Decisions", "AerialReach", "Kicking", "OneOnOnes", "Throwing"] },
    "Sweeper Keeper": { key: ["FirstTouch", "Kicking", "Passing", "Anticipation", "Composure", "Decisions", "Positioning", "Reflexes"], preferred: ["Communication", "Handling", "RushingOut", "Vision", "Acceleration", "Pace"] },
    "Centre-Back": { key: ["Heading", "Marking", "Tackling", "Positioning", "JumpingReach", "Strength"], preferred: ["Aggression", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Pace"] },
    "Ball-Playing Centre-Back": { key: ["Heading", "Marking", "Passing", "Tackling", "Positioning", "JumpingReach", "Strength"], preferred: ["Technique", "Aggression", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Vision", "Pace"] },
    "Wide Centre-Back": { key: ["Heading", "Marking", "Tackling", "Positioning", "JumpingReach", "Strength"], preferred: ["Aggression", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Pace", "Stamina"] },
    "Full-Back": { key: ["Marking", "Tackling", "Positioning", "Teamwork", "WorkRate", "Pace", "Stamina"], preferred: ["Crossing", "Passing", "Anticipation", "Composure", "Concentration", "Decisions", "Strength"] },
    "Holding Full-Back": { key: ["Marking", "Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork"], preferred: ["Passing", "Bravery", "Composure", "Decisions", "Strength", "Stamina"] },
    "Wing-Back": { key: ["Marking", "Tackling", "Positioning", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"], preferred: ["Crossing", "Dribbling", "Anticipation", "Composure", "Concentration", "Decisions", "Agility"] },
    "Holding Midfielder": { key: ["Marking", "Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork"], preferred: ["Passing", "Aggression", "Bravery", "Composure", "Decisions", "Strength", "Stamina"] },
    "Defensive Midfielder": { key: ["Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork", "WorkRate", "Stamina"], preferred: ["Marking", "Aggression", "Bravery", "Composure", "Decisions", "Strength"] },
    "Ball-Winning Midfielder": { key: ["Tackling", "Aggression", "Teamwork", "WorkRate", "Stamina"], preferred: ["Marking", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions", "Positioning", "Agility", "Pace", "Strength"] },
    "Midfielder": { key: ["Tackling", "Positioning", "Teamwork", "WorkRate", "Stamina"], preferred: ["Marking", "Passing", "Anticipation", "Composure", "Concentration", "Decisions", "Strength"] },
    "Box-to-Box Midfielder": { key: ["Tackling", "Teamwork", "WorkRate", "Stamina"], preferred: ["Passing", "Anticipation", "Composure", "Decisions", "OffTheBall", "Positioning", "Pace", "Strength"] },
    "Wide Midfielder": { key: ["Crossing", "Tackling", "Teamwork", "WorkRate", "Stamina"], preferred: ["Dribbling", "Marking", "Passing", "Anticipation", "Composure", "Concentration", "Decisions", "Positioning", "Pace"] },
    "Defensive Winger": { key: ["Crossing", "Tackling", "Teamwork", "WorkRate", "Stamina"], preferred: ["Dribbling", "Marking", "Anticipation", "Concentration", "Decisions", "Positioning", "Acceleration", "Pace"] },
    "Pressing Winger": { key: ["Tackling", "Aggression", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"], preferred: ["Crossing", "Dribbling", "Anticipation", "Bravery", "Concentration", "Positioning"] },
    "Wide Forward": { key: ["Dribbling", "Anticipation", "OffTheBall", "WorkRate", "Acceleration", "Pace"], preferred: ["Crossing", "Finishing", "FirstTouch", "Teamwork", "Stamina"] },
    "Attacking Midfielder": { key: ["FirstTouch", "Passing", "Technique", "Anticipation", "Composure", "OffTheBall"], preferred: ["Decisions", "Teamwork", "Vision", "WorkRate", "Acceleration"] },
    "Pressing Attacking Midfielder": { key: ["Tackling", "Aggression", "Anticipation", "Teamwork", "WorkRate", "Acceleration", "Stamina"], preferred: ["FirstTouch", "Passing", "Composure", "Decisions", "OffTheBall"] },
    "Centre Forward": { key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Acceleration", "Pace"], preferred: ["Heading", "Technique", "WorkRate", "Agility", "Balance", "Stamina", "Strength"] },
    "Advanced Forward": { key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Acceleration", "Pace"], preferred: ["Dribbling", "Technique", "WorkRate", "Agility", "Balance", "Stamina"] },
    "Pressing Forward": { key: ["Finishing", "FirstTouch", "Aggression", "Anticipation", "Bravery", "OffTheBall", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"], preferred: ["Composure", "Decisions", "Strength"] }
  }
};

const roleNameAliases = {
  "Ball-Playing Goalkeeper": "Ball-Playing Goalkeeper",
  "Ball Playing Defender": "Ball-Playing Defender",
  "Ball Playing Centre Back": "Ball-Playing Centre-Back",
  "Ball-Playing Centre-Back": "Ball-Playing Defender",
  "Centre-Back": "Central Defender",
  "No-Nonsense Centre Back": "No-Nonsense Centre-Back",
  "Wide Centre Back": "Wide Centre-Back",
  "Full Back": "Full-Back",
  "Wing Back": "Wing-Back",
  "Complete Wing Back": "Complete Wing-Back",
  "Inverted Wing Back": "Inverted Wing-Back",
  "Anchor / DM": "Anchor",
  "Ball Winner": "Ball-Winning Midfielder",
  "Deep Lying Playmaker": "Deep-Lying Playmaker",
  "Box To Box Midfielder": "Box-to-Box Midfielder",
  "Deep Lying Forward": "Deep-Lying Forward",
  "Target / Complete Forward": "Complete Forward"
};

const verifiedFm26RoleProfiles = {
  ip: {
    "Goalkeeper": {
      key: ["AerialReach", "CommandOfArea", "Communication", "Handling", "Reflexes", "Agility", "Concentration", "Positioning"],
      preferred: ["Kicking", "OneOnOnes", "Throwing", "Anticipation", "Decisions"]
    },
    "Ball-Playing Goalkeeper": {
      key: ["AerialReach", "CommandOfArea", "Communication", "Handling", "Kicking", "Reflexes", "Agility", "Concentration", "Positioning"],
      preferred: ["Eccentricity", "OneOnOnes", "Throwing", "Anticipation", "Composure", "Decisions", "Passing"]
    },
    "No-Nonsense Goalkeeper": {
      key: ["AerialReach", "CommandOfArea", "Communication", "Handling", "Reflexes", "Agility", "Concentration", "Positioning"],
      preferred: ["OneOnOnes", "Anticipation", "Decisions"]
    },
    "Centre-Back": {
      key: ["Heading", "Marking", "Tackling", "Anticipation", "Positioning", "JumpingReach", "Strength"],
      preferred: ["Aggression", "Bravery", "Composure", "Concentration", "Decisions", "Pace"]
    },
    "Ball-Playing Centre-Back": {
      key: ["Heading", "Marking", "Passing", "Tackling", "Anticipation", "Composure", "Positioning", "JumpingReach", "Strength"],
      preferred: ["FirstTouch", "Technique", "Aggression", "Bravery", "Concentration", "Decisions", "Vision", "Pace"]
    },
    "No-Nonsense Centre-Back": {
      key: ["Heading", "Marking", "Tackling", "Anticipation", "Positioning", "JumpingReach", "Strength"],
      preferred: ["Aggression", "Bravery", "Concentration", "Pace"]
    },
    "Wide Centre-Back": {
      key: ["Heading", "Marking", "Tackling", "Anticipation", "Positioning", "JumpingReach", "Strength"],
      preferred: ["Dribbling", "Aggression", "Bravery", "Composure", "Concentration", "Decisions", "WorkRate", "Acceleration", "Agility", "Pace", "Stamina"]
    },
    "Advanced Centre-Back": {
      key: ["Heading", "Marking", "Passing", "Tackling", "Technique", "Anticipation", "Composure", "Decisions", "Positioning", "Teamwork", "JumpingReach", "Strength"],
      preferred: ["Dribbling", "FirstTouch", "Aggression", "Bravery", "Concentration", "Vision", "Pace", "Stamina"]
    },
    "Overlapping Centre-Back": {
      key: ["Crossing", "Heading", "Marking", "Tackling", "Anticipation", "WorkRate", "JumpingReach", "Pace", "Stamina", "Strength"],
      preferred: ["Dribbling", "Technique", "Aggression", "Bravery", "Composure", "Concentration", "Decisions", "OffTheBall", "Positioning", "Acceleration", "Agility"]
    },
    "Full-Back": {
      key: ["Marking", "Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork", "Acceleration"],
      preferred: ["Crossing", "Dribbling", "Passing", "Technique", "Decisions", "WorkRate", "Agility", "Pace", "Stamina"]
    },
    "Inside Full-Back": {
      key: ["Heading", "Marking", "Tackling", "Anticipation", "Positioning", "Strength"],
      preferred: ["Dribbling", "Aggression", "Bravery", "Composure", "Concentration", "Decisions", "WorkRate", "Acceleration", "Agility", "JumpingReach", "Pace", "Stamina"]
    },
    "Inside Wing-Back": {
      key: ["Passing", "Tackling", "Anticipation", "Composure", "Decisions", "Positioning", "Teamwork", "Acceleration"],
      preferred: ["FirstTouch", "Marking", "Technique", "Concentration", "WorkRate", "Agility", "Pace", "Stamina"]
    },
    "Playmaking Wing-Back": {
      key: ["FirstTouch", "Passing", "Tackling", "Technique", "Composure", "Decisions", "Positioning", "Teamwork", "Vision", "Acceleration"],
      preferred: ["Crossing", "Dribbling", "Marking", "Anticipation", "Concentration", "OffTheBall", "WorkRate", "Agility", "Pace", "Stamina"]
    },
    "Wing-Back": {
      key: ["Crossing", "Marking", "Tackling", "Teamwork", "WorkRate", "Acceleration", "Pace", "Stamina"],
      preferred: ["Dribbling", "FirstTouch", "Passing", "Technique", "Anticipation", "Concentration", "Decisions", "OffTheBall", "Positioning", "Agility", "Balance"]
    },
    "Advanced Wing-Back": {
      key: ["Crossing", "Dribbling", "Technique", "OffTheBall", "Teamwork", "WorkRate", "Acceleration", "Agility", "Pace", "Stamina"],
      preferred: ["FirstTouch", "Marking", "Passing", "Tackling", "Anticipation", "Decisions", "Flair", "Positioning", "Balance"]
    },
    "Defensive Midfielder": {
      key: ["Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork"],
      preferred: ["FirstTouch", "Marking", "Passing", "Aggression", "Composure", "Decisions", "WorkRate", "Stamina", "Strength"]
    },
    "Box-to-Box Midfielder": {
      key: ["Passing", "Tackling", "OffTheBall", "Teamwork", "WorkRate", "Stamina"],
      preferred: ["Dribbling", "Finishing", "FirstTouch", "LongShots", "Technique", "Aggression", "Anticipation", "Composure", "Decisions", "Positioning", "Acceleration", "Balance", "Pace", "Strength"]
    },
    "Box-to-Box Playmaker": {
      key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision", "WorkRate", "Stamina"],
      preferred: ["Dribbling", "Marking", "Tackling", "Anticipation", "Positioning", "Acceleration", "Agility", "Balance", "Pace"]
    },
    "Deep-Lying Playmaker": {
      key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision"],
      preferred: ["Marking", "Tackling", "Anticipation", "Concentration", "Positioning", "WorkRate", "Balance", "Stamina"]
    },
    "Half-Back": {
      key: ["Heading", "Marking", "Tackling", "Anticipation", "Concentration", "Positioning", "Teamwork", "JumpingReach", "Strength"],
      preferred: ["FirstTouch", "Passing", "Aggression", "Bravery", "Composure", "Decisions", "WorkRate", "Stamina"]
    },
    "Central Midfielder": {
      key: ["FirstTouch", "Passing", "Tackling", "Decisions", "Teamwork"],
      preferred: ["Technique", "Anticipation", "Composure", "Concentration", "OffTheBall", "Positioning", "Vision", "WorkRate", "Stamina"]
    },
    "Advanced Playmaker": {
      key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision"],
      preferred: ["Crossing", "Dribbling", "Anticipation", "Flair", "Acceleration", "Agility"]
    },
    "Midfield Playmaker": {
      key: ["FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision"],
      preferred: ["Dribbling", "Tackling", "Anticipation", "Flair", "Positioning", "WorkRate", "Agility", "Stamina"]
    },
    "Wide Central Midfielder": {
      key: ["FirstTouch", "Passing", "Tackling", "Decisions", "Teamwork"],
      preferred: ["Crossing", "Dribbling", "Technique", "Anticipation", "Composure", "Concentration", "OffTheBall", "Positioning", "Vision", "WorkRate", "Agility", "Stamina"]
    },
    "Wide Midfielder": {
      key: ["Crossing", "Passing", "Technique", "Teamwork", "WorkRate", "Pace", "Stamina"],
      preferred: ["Dribbling", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Vision", "Acceleration", "Agility"]
    },
    "Inside Winger": {
      key: ["Dribbling", "FirstTouch", "Technique", "Composure", "Teamwork", "Acceleration", "Agility"],
      preferred: ["Crossing", "LongShots", "Passing", "Anticipation", "Flair", "OffTheBall", "Vision", "WorkRate", "Balance", "Pace", "Stamina"]
    },
    "Playmaking Winger": {
      key: ["Crossing", "Dribbling", "FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision", "Acceleration"],
      preferred: ["Anticipation", "Flair", "WorkRate", "Agility", "Pace", "Stamina"]
    },
    "Winger": {
      key: ["Crossing", "Dribbling", "Technique", "Teamwork", "Acceleration", "Agility", "Pace"],
      preferred: ["FirstTouch", "Passing", "Anticipation", "Flair", "OffTheBall", "WorkRate", "Balance", "Stamina"]
    },
    "Attacking Midfielder": {
      key: ["FirstTouch", "LongShots", "Passing", "Technique", "Composure", "Flair", "OffTheBall"],
      preferred: ["Crossing", "Dribbling", "Finishing", "Anticipation", "Decisions", "Vision", "Acceleration", "Agility"]
    },
    "Channel Midfielder": {
      key: ["Crossing", "FirstTouch", "Passing", "Technique", "Composure", "OffTheBall", "WorkRate", "Acceleration"],
      preferred: ["Dribbling", "LongShots", "Anticipation", "Decisions", "Flair", "Vision", "Agility", "Pace", "Stamina"]
    },
    "Free Role": {
      key: ["Dribbling", "FirstTouch", "LongShots", "Passing", "Technique", "Composure", "Flair", "OffTheBall", "Vision"],
      preferred: ["Crossing", "Finishing", "Anticipation", "Decisions", "Acceleration", "Agility"]
    },
    "Second Striker": {
      key: ["Finishing", "FirstTouch", "Anticipation", "Composure", "OffTheBall", "Acceleration"],
      preferred: ["Dribbling", "LongShots", "Passing", "Technique", "Concentration", "Decisions", "WorkRate", "Agility", "Pace", "Stamina"]
    },
    "Wide Forward": {
      key: ["Dribbling", "FirstTouch", "Technique", "Anticipation", "OffTheBall", "Acceleration", "Agility", "Pace"],
      preferred: ["Crossing", "Finishing", "Passing", "Composure", "Flair", "WorkRate", "Balance", "Stamina"]
    },
    "Inside Forward": {
      key: ["Dribbling", "FirstTouch", "Technique", "Anticipation", "Composure", "OffTheBall", "Acceleration", "Agility"],
      preferred: ["Crossing", "Finishing", "LongShots", "Passing", "Flair", "Vision", "WorkRate", "Balance", "Pace", "Stamina"]
    },
    "Centre Forward": {
      key: ["Finishing", "FirstTouch", "Heading", "Technique", "Composure", "OffTheBall", "Acceleration", "Strength"],
      preferred: ["Dribbling", "Passing", "Anticipation", "Decisions", "Agility", "Balance", "JumpingReach", "Pace"]
    },
    "Channel Forward": {
      key: ["Dribbling", "Finishing", "FirstTouch", "Technique", "Composure", "OffTheBall", "WorkRate", "Acceleration"],
      preferred: ["Crossing", "Heading", "Passing", "Anticipation", "Decisions", "Agility", "Balance", "Pace", "Stamina"]
    },
    "Deep-Lying Forward": {
      key: ["Finishing", "FirstTouch", "Technique", "Composure", "OffTheBall", "Strength"],
      preferred: ["Dribbling", "Passing", "Anticipation", "Decisions", "Teamwork", "Vision", "Balance"]
    },
    "False Nine": {
      key: ["Dribbling", "FirstTouch", "Passing", "Technique", "Composure", "Decisions", "OffTheBall", "Teamwork", "Vision", "Acceleration"],
      preferred: ["Finishing", "Anticipation", "Flair", "Agility", "Balance"]
    },
    "Poacher": {
      key: ["Finishing", "Heading", "Anticipation", "Composure", "Concentration", "OffTheBall", "Acceleration"],
      preferred: ["FirstTouch", "Technique", "Decisions", "Balance"]
    },
    "Target Forward": {
      key: ["Finishing", "Heading", "Aggression", "Bravery", "Composure", "OffTheBall", "Balance", "JumpingReach", "Strength"],
      preferred: ["FirstTouch", "Anticipation", "Decisions", "Teamwork"]
    }
  },
  oop: {
    "Line-Holding Keeper": { key: ["Positioning", "Concentration"], preferred: [] },
    "Sweeper Keeper": { key: ["RushingOut", "Anticipation", "Decisions"], preferred: [] },
    "Covering Centre-Back": { key: ["Anticipation", "Pace", "Marking"], preferred: [] },
    "Stopping Centre-Back": { key: ["Aggression", "Tackling", "Strength"], preferred: [] },
    "Covering Wide Centre-Back": { key: ["Anticipation", "Pace", "Marking"], preferred: [] },
    "Stopping Wide Centre-Back": { key: ["Aggression", "Tackling", "Strength"], preferred: [] },
    "Holding Full-Back": { key: ["Positioning", "Concentration", "Marking"], preferred: [] },
    "Pressing Full-Back": { key: ["Aggression", "WorkRate", "Anticipation"], preferred: [] },
    "Holding Wing-Back": { key: ["Positioning", "Concentration", "Marking"], preferred: [] },
    "Pressing Wing-Back": { key: ["Aggression", "WorkRate", "Anticipation"], preferred: [] },
    "Dropping Defensive Midfielder": { key: ["Positioning", "Decisions", "Anticipation"], preferred: [] },
    "Pressing Defensive Midfielder": { key: ["Aggression", "WorkRate", "Anticipation"], preferred: [] },
    "Screening Defensive Midfielder": { key: ["Positioning", "Concentration", "Marking"], preferred: [] },
    "Wide Covering Defensive Midfielder": { key: ["Anticipation", "Pace", "WorkRate"], preferred: [] },
    "Pressing Central Midfielder": { key: ["Aggression", "WorkRate", "Anticipation"], preferred: [] },
    "Screening Central Midfielder": { key: ["Positioning", "Concentration", "Marking"], preferred: [] },
    "Wide Covering Central Midfielder": { key: ["Anticipation", "Pace", "WorkRate"], preferred: [] },
    "Tracking Wide Midfielder": { key: ["Marking", "WorkRate", "Stamina"], preferred: [] },
    "Wide Outlet Wide Midfielder": { key: ["OffTheBall", "Pace", "Anticipation"], preferred: [] },
    "Central Outlet Attacking Midfielder": { key: ["OffTheBall", "Decisions", "Anticipation"], preferred: [] },
    "Splitting Outlet Attacking Midfielder": { key: ["OffTheBall", "Pace", "Anticipation"], preferred: [] },
    "Tracking Attacking Midfielder": { key: ["Marking", "WorkRate", "Stamina"], preferred: [] },
    "Inside Outlet Winger": { key: ["OffTheBall", "Decisions", "Anticipation"], preferred: [] },
    "Tracking Winger": { key: ["Marking", "WorkRate", "Stamina"], preferred: [] },
    "Wide Outlet Winger": { key: ["OffTheBall", "Pace", "Anticipation"], preferred: [] },
    "Central Outlet Centre Forward": { key: ["OffTheBall", "Decisions", "Anticipation"], preferred: [] },
    "Splitting Outlet Centre Forward": { key: ["OffTheBall", "Pace", "Anticipation"], preferred: [] },
    "Tracking Centre Forward": { key: ["Marking", "WorkRate", "Stamina"], preferred: [] }
  }
};

const fm26RoleAliases = {
  "Sweeper Keeper": { ip: "Ball-Playing Goalkeeper", oop: "Sweeper Keeper" },
  "Central Defender": { ip: "Centre-Back", oop: "Covering Centre-Back" },
  "Centre-Back": { ip: "Centre-Back", oop: "Covering Centre-Back" },
  "Ball-Playing Defender": { ip: "Ball-Playing Centre-Back", oop: "Covering Centre-Back" },
  "Ball-Playing Centre-Back": { ip: "Ball-Playing Centre-Back", oop: "Covering Centre-Back" },
  "Libero": { ip: "Advanced Centre-Back", oop: "Covering Centre-Back" },
  "Complete Wing-Back": { ip: "Advanced Wing-Back", oop: "Pressing Wing-Back" },
  "Inverted Full-Back": { ip: "Inside Full-Back", oop: "Holding Full-Back" },
  "Inverted Wing-Back": { ip: "Inside Wing-Back", oop: "Holding Wing-Back" },
  "Full-Back": { ip: "Full-Back", oop: "Holding Full-Back" },
  "Wing-Back": { ip: "Wing-Back", oop: "Pressing Wing-Back" },
  "Holding Full-Back": { oop: "Holding Full-Back" },
  "Anchor": { ip: "Half-Back", oop: "Screening Defensive Midfielder" },
  "Holding Midfielder": { ip: "Defensive Midfielder", oop: "Screening Defensive Midfielder" },
  "Ball-Winning Midfielder": { ip: "Defensive Midfielder", oop: "Pressing Defensive Midfielder" },
  "Box-to-Box Midfielder": { ip: "Box-to-Box Midfielder", oop: "Pressing Central Midfielder" },
  "Roaming Playmaker": { ip: "Midfield Playmaker", oop: "Wide Covering Central Midfielder" },
  "Regista": { ip: "Deep-Lying Playmaker", oop: "Dropping Defensive Midfielder" },
  "Segundo Volante": { ip: "Box-to-Box Midfielder", oop: "Pressing Defensive Midfielder" },
  "Carrilero": { ip: "Wide Central Midfielder", oop: "Wide Covering Central Midfielder" },
  "Mezzala": { ip: "Wide Central Midfielder", oop: "Wide Covering Central Midfielder" },
  "Midfielder": { ip: "Central Midfielder", oop: "Pressing Central Midfielder" },
  "Wide Midfielder": { ip: "Wide Midfielder", oop: "Tracking Wide Midfielder" },
  "Defensive Winger": { ip: "Wide Midfielder", oop: "Tracking Winger" },
  "Pressing Winger": { ip: "Winger", oop: "Tracking Winger" },
  "Inverted Winger": { ip: "Inside Winger", oop: "Inside Outlet Winger" },
  "Raumdeuter": { ip: "Wide Forward", oop: "Wide Outlet Winger" },
  "Shadow Striker": { ip: "Second Striker", oop: "Central Outlet Attacking Midfielder" },
  "Enganche": { ip: "Free Role", oop: "Central Outlet Attacking Midfielder" },
  "Trequartista": { ip: "Free Role", oop: "Central Outlet Attacking Midfielder" },
  "Advanced Forward": { ip: "Channel Forward", oop: "Splitting Outlet Centre Forward" },
  "Pressing Forward": { ip: "Channel Forward", oop: "Tracking Centre Forward" },
  "Deep-Lying Forward": { ip: "Deep-Lying Forward", oop: "Central Outlet Centre Forward" }
};

const positionAliases = {
  GK: ["GK"],
  DC: ["DC", "D C", "CB"],
  DR: ["DR", "D R", "RB", "WBR"],
  DL: ["DL", "D L", "LB", "WBL"],
  WBR: ["WBR", "WB R", "DR", "MR"],
  WBL: ["WBL", "WB L", "DL", "ML"],
  DM: ["DM", "DMC", "MC"],
  MC: ["MC", "M C", "DM", "AMC"],
  MR: ["MR", "M R", "AMR", "WBR"],
  ML: ["ML", "M L", "AML", "WBL"],
  AMR: ["AMR", "AM R", "MR"],
  AML: ["AML", "AM L", "ML"],
  AMC: ["AMC", "AM C", "MC"],
  ST: ["ST", "SC", "FC"]
};

function normaliseTemplateSlot(slot) {
  return {
    ...slot,
    ipDuty: "Default",
    oopDuty: "Default"
  };
}

const els = {
  csvFile: document.querySelector("#csvFile"),
  importStatus: document.querySelector("#importStatus"),
  transferFile: document.querySelector("#transferFile"),
  transferStatus: document.querySelector("#transferStatus"),
  clearTransferBtn: document.querySelector("#clearTransferBtn"),
  downloadSetupPackSidebarBtn: document.querySelector("#downloadSetupPackSidebarBtn"),
  goSetupBtn: document.querySelector("#goSetupBtn"),
  listSaveName: document.querySelector("#listSaveName"),
  saveSquadListBtn: document.querySelector("#saveSquadListBtn"),
  saveTransferListBtn: document.querySelector("#saveTransferListBtn"),
  savedSquadListSelect: document.querySelector("#savedSquadListSelect"),
  savedTransferListSelect: document.querySelector("#savedTransferListSelect"),
  loadSquadListBtn: document.querySelector("#loadSquadListBtn"),
  loadTransferListBtn: document.querySelector("#loadTransferListBtn"),
  deleteSquadListBtn: document.querySelector("#deleteSquadListBtn"),
  deleteTransferListBtn: document.querySelector("#deleteTransferListBtn"),
  listSaveStatus: document.querySelector("#listSaveStatus"),
  tacticSaveName: document.querySelector("#tacticSaveName"),
  saveTacticBtn: document.querySelector("#saveTacticBtn"),
  savedTacticSelect: document.querySelector("#savedTacticSelect"),
  loadTacticBtn: document.querySelector("#loadTacticBtn"),
  deleteTacticBtn: document.querySelector("#deleteTacticBtn"),
  tacticSaveStatus: document.querySelector("#tacticSaveStatus"),
  demoModeBtn: document.querySelector("#demoModeBtn"),
  importHealth: document.querySelector("#importHealth"),
  templateSelect: document.querySelector("#templateSelect"),
  applyTemplateBtn: document.querySelector("#applyTemplateBtn"),
  onboardingWizard: document.querySelector("#onboardingWizard"),
  quickSetupBtn: document.querySelector("#quickSetupBtn"),
  quickUploadSquadBtn: document.querySelector("#quickUploadSquadBtn"),
  quickTacticBtn: document.querySelector("#quickTacticBtn"),
  quickDemoBtn: document.querySelector("#quickDemoBtn"),
  resultStatusTag: document.querySelector("#resultStatusTag"),
  resultScreen: document.querySelector("#resultScreen"),
  copyShareLinkBtn: document.querySelector("#copyShareLinkBtn"),
  downloadReportSummaryBtn: document.querySelector("#downloadReportSummaryBtn"),
  savesDashboardTag: document.querySelector("#savesDashboardTag"),
  savesDashboard: document.querySelector("#savesDashboard"),
  sampleBtn: document.querySelector("#sampleBtn"),
  addSlotBtn: document.querySelector("#addSlotBtn"),
  resetBoardBtn: document.querySelector("#resetBoardBtn"),
  phaseSelect: document.querySelector("#phaseSelect"),
  roleSelect: document.querySelector("#roleSelect"),
  squadTitle: document.querySelector("#squadTitle"),
  playerCount: document.querySelector("#playerCount"),
  avgAge: document.querySelector("#avgAge"),
  tacticScore: document.querySelector("#tacticScore"),
  tacticBuilder: document.querySelector("#tacticBuilder"),
  confidenceTag: document.querySelector("#confidenceTag"),
  systemTag: document.querySelector("#systemTag"),
  pitch: document.querySelector("#pitch"),
  insights: document.querySelector("#insights"),
  bestXi: document.querySelector("#bestXi"),
  roleRanking: document.querySelector("#roleRanking"),
  roleTag: document.querySelector("#roleTag"),
  maxAge: document.querySelector("#maxAge"),
  minScore: document.querySelector("#minScore"),
  minScoreValue: document.querySelector("#minScoreValue"),
  scoutPhase: document.querySelector("#scoutPhase"),
  scoutPosition: document.querySelector("#scoutPosition"),
  scoutRole: document.querySelector("#scoutRole"),
  scoutDuty: document.querySelector("#scoutDuty"),
  scoutTargetTag: document.querySelector("#scoutTargetTag"),
  scoutTargetGuide: document.querySelector("#scoutTargetGuide"),
  scoutSourceTitle: document.querySelector("#scoutSourceTitle"),
  scoutSourceText: document.querySelector("#scoutSourceText"),
  scoutList: document.querySelector("#scoutList"),
  weaknessReport: document.querySelector("#weaknessReport"),
  riskWarnings: document.querySelector("#riskWarnings"),
  tacticRecommendation: document.querySelector("#tacticRecommendation"),
  tacticLibraryMatches: document.querySelector("#tacticLibraryMatches"),
  libraryTag: document.querySelector("#libraryTag"),
  recommendTag: document.querySelector("#recommendTag"),
  applyRecommendedTacticBtn: document.querySelector("#applyRecommendedTacticBtn"),
  transferCompareSquadSelect: document.querySelector("#transferCompareSquadSelect"),
  transferCompareTargetSelect: document.querySelector("#transferCompareTargetSelect"),
  transferComparePanel: document.querySelector("#transferComparePanel"),
  transferCompareTag: document.querySelector("#transferCompareTag"),
  depthChart: document.querySelector("#depthChart"),
  playerTable: document.querySelector("#playerTable"),
  dataTag: document.querySelector("#dataTag"),
  downloadBtn: document.querySelector("#downloadBtn"),
  downloadDepthBtn: document.querySelector("#downloadDepthBtn"),
  downloadSquadViewBtn: document.querySelector("#downloadSquadViewBtn"),
  downloadSetupPackBtn: document.querySelector("#downloadSetupPackBtn"),
  setupSquadViewBtn: document.querySelector("#setupSquadViewBtn"),
  downloadShortlistViewBtn: document.querySelector("#downloadShortlistViewBtn"),
  downloadTacticCaptureBtn: document.querySelector("#downloadTacticCaptureBtn"),
  downloadTacticBriefBtn: document.querySelector("#downloadTacticBriefBtn"),
  calculationGuide: document.querySelector("#calculationGuide"),
  calcRoleTag: document.querySelector("#calcRoleTag"),
  customWeightEditor: document.querySelector("#customWeightEditor"),
  customWeightTag: document.querySelector("#customWeightTag"),
  selectedSlotDepth: document.querySelector("#selectedSlotDepth"),
  selectedSlotTag: document.querySelector("#selectedSlotTag"),
  projectName: document.querySelector("#projectName"),
  saveProjectBtn: document.querySelector("#saveProjectBtn"),
  projectSelect: document.querySelector("#projectSelect"),
  loadProjectBtn: document.querySelector("#loadProjectBtn"),
  deleteProjectBtn: document.querySelector("#deleteProjectBtn"),
  compareProjectSelect: document.querySelector("#compareProjectSelect"),
  compareProjectBtn: document.querySelector("#compareProjectBtn"),
  compareTag: document.querySelector("#compareTag"),
  comparisonPanel: document.querySelector("#comparisonPanel"),
  reportSummary: document.querySelector("#reportSummary"),
  downloadCreatorReportBtn: document.querySelector("#downloadCreatorReportBtn"),
  downloadShareCardBtn: document.querySelector("#downloadShareCardBtn"),
  downloadProjectJsonBtn: document.querySelector("#downloadProjectJsonBtn"),
  billingStatusTag: document.querySelector("#billingStatusTag"),
  activePlanLabel: document.querySelector("#activePlanLabel"),
  activePlanText: document.querySelector("#activePlanText"),
  licenceCodeInput: document.querySelector("#licenceCodeInput"),
  applyLicenceBtn: document.querySelector("#applyLicenceBtn"),
  resetLicenceBtn: document.querySelector("#resetLicenceBtn"),
  licenceStatus: document.querySelector("#licenceStatus"),
  ownerUnlockBtn: document.querySelector("#ownerUnlockBtn"),
  startTrialBtn: document.querySelector("#startTrialBtn"),
  accountSignedOut: document.querySelector("#accountSignedOut"),
  accountSignedIn: document.querySelector("#accountSignedIn"),
  accountEmail: document.querySelector("#accountEmail"),
  accountPassword: document.querySelector("#accountPassword"),
  accountEmailLabel: document.querySelector("#accountEmailLabel"),
  accountStatus: document.querySelector("#accountStatus"),
  signUpBtn: document.querySelector("#signUpBtn"),
  signInBtn: document.querySelector("#signInBtn"),
  signOutBtn: document.querySelector("#signOutBtn"),
  syncLocalSavesBtn: document.querySelector("#syncLocalSavesBtn"),
  proPaymentLinkInput: document.querySelector("#proPaymentLinkInput"),
  creatorPaymentLinkInput: document.querySelector("#creatorPaymentLinkInput"),
  lifetimePaymentLinkInput: document.querySelector("#lifetimePaymentLinkInput"),
  savePaymentLinksBtn: document.querySelector("#savePaymentLinksBtn"),
  outreachStatusTag: document.querySelector("#outreachStatusTag"),
  creatorNameInput: document.querySelector("#creatorNameInput"),
  creatorContactInput: document.querySelector("#creatorContactInput"),
  creatorAngleInput: document.querySelector("#creatorAngleInput"),
  creatorOfferInput: document.querySelector("#creatorOfferInput"),
  addCreatorLeadBtn: document.querySelector("#addCreatorLeadBtn"),
  downloadOutreachCsvBtn: document.querySelector("#downloadOutreachCsvBtn"),
  downloadCreatorPackBtn: document.querySelector("#downloadCreatorPackBtn"),
  copyOutreachBtn: document.querySelector("#copyOutreachBtn"),
  openEmailDraftBtn: document.querySelector("#openEmailDraftBtn"),
  creatorLeadList: document.querySelector("#creatorLeadList"),
  outreachMessage: document.querySelector("#outreachMessage")
};

function value(player, attr) {
  const keys = [attr, attr.replace(/([A-Z])/g, " $1").trim(), attr.toLowerCase()];
  for (const key of keys) {
    const found = Object.keys(player).find((candidate) => normalise(candidate) === normalise(key));
    if (found && Number.isFinite(Number(player[found]))) return Number(player[found]);
  }
  return 10;
}

function normalise(text) {
  return String(text || "").replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function parseAttributeList(text) {
  return [...new Set(String(text || "")
    .split(/[,;\n]/)
    .map((attr) => attr.trim())
    .filter(Boolean))];
}

function safeJsonParse(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

function cloneData(valueToClone) {
  return JSON.parse(JSON.stringify(valueToClone));
}

function loadStoredProjects() {
  state.projects = safeJsonParse(localStorage.getItem(storageKey) || "[]", []);
}

function loadCustomProfiles() {
  state.customProfiles = safeJsonParse(localStorage.getItem(customProfilesKey) || "{}", {});
}

function loadSavedPlayerLists() {
  state.savedSquadLists = safeJsonParse(localStorage.getItem(savedSquadListsKey) || "[]", []);
  state.savedTransferLists = safeJsonParse(localStorage.getItem(savedTransferListsKey) || "[]", []);
  state.savedTactics = safeJsonParse(localStorage.getItem(savedTacticsKey) || "[]", []);
}

function loadEntitlement() {
  const saved = safeJsonParse(localStorage.getItem(entitlementKey) || "null", null);
  state.entitlement = saved?.plan ? saved : { plan: "free", source: "default", code: "" };
}

function loadCreatorLeads() {
  state.creatorLeads = safeJsonParse(localStorage.getItem(creatorLeadsKey) || "[]", []);
}

function loadPaymentLinks() {
  state.paymentLinks = {
    ...defaultPaymentLinks,
    ...safeJsonParse(localStorage.getItem(paymentLinksKey) || "{}", {})
  };
}

function loadSharedReport() {
  const match = String(window.location.hash || "").match(/^#report=(.+)$/);
  if (!match) return;
  try {
    state.sharedReport = JSON.parse(decodeURIComponent(match[1]));
  } catch {
    state.sharedReport = null;
  }
}

function persistEntitlement() {
  localStorage.setItem(entitlementKey, JSON.stringify(state.entitlement));
}

function persistCreatorLeads() {
  localStorage.setItem(creatorLeadsKey, JSON.stringify(state.creatorLeads));
}

function persistPaymentLinks() {
  localStorage.setItem(paymentLinksKey, JSON.stringify(state.paymentLinks));
}

function isEntitlementActive() {
  const expiresAt = state.entitlement?.expiresAt;
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() > Date.now();
}

function currentPlan() {
  if (!isEntitlementActive()) return "free";
  return state.entitlement?.plan || "free";
}

const trialUsedKey = "fm26SquadTacticLabTrialUsed";
const trialLengthMs = 3 * 24 * 60 * 60 * 1000;

function startTrial() {
  if (localStorage.getItem(trialUsedKey)) {
    if (els.licenceStatus) els.licenceStatus.textContent = "Your free trial has already been used on this browser. Upgrade to Pro to keep full access.";
    return;
  }
  const expiresAt = new Date(Date.now() + trialLengthMs).toISOString();
  state.entitlement = { plan: "pro", source: "trial", code: "", updatedAt: new Date().toISOString(), expiresAt };
  persistEntitlement();
  localStorage.setItem(trialUsedKey, "1");
  cloudUpsertEntitlement(state.entitlement);
  render();
}

function hasAccess(requiredPlan = "pro") {
  return (planRank[currentPlan()] || 0) >= (planRank[requiredPlan] || 0);
}

function gateMessage(title, body, requiredPlan = "pro") {
  return `
    <article class="insight gated">
      <div>
        <strong>${title}</strong>
        <p class="muted">${body}</p>
        <button class="go-business-btn primary-btn" type="button" data-required-plan="${requiredPlan}">View Plans</button>
      </div>
    </article>
  `;
}

function bindGateButtons() {
  document.querySelectorAll(".go-business-btn").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector('.tab[data-view="business"]')?.click();
    });
  });
}

function applyEntitlement(plan, source = "manual", code = "") {
  state.entitlement = { plan, source, code, updatedAt: new Date().toISOString() };
  persistEntitlement();
  cloudUpsertEntitlement(state.entitlement);
  render();
}

function applyLicenceCode() {
  const code = String(els.licenceCodeInput?.value || "").trim().toUpperCase();
  const match = licenceCodes[code];
  if (!match) {
    if (els.licenceStatus) els.licenceStatus.textContent = "Code not recognised.";
    return;
  }
  applyEntitlement(match.plan, match.source, code);
  if (els.licenceStatus) els.licenceStatus.textContent = `${match.plan.toUpperCase()} access unlocked.`;
}

function resetLicence() {
  state.entitlement = { plan: "free", source: "default", code: "" };
  persistEntitlement();
  cloudUpsertEntitlement(state.entitlement);
  render();
}

function applyHiddenOwnerAccess() {
  const params = new URLSearchParams(window.location.search);
  const ownerCode = params.get("owner") || params.get("admin") || window.location.hash.replace("#", "");
  const match = licenceCodes[String(ownerCode || "").trim().toUpperCase()];
  if (match?.plan === "owner") {
    applyEntitlement("owner", "hidden-owner", String(ownerCode).trim().toUpperCase());
  }
}

// --- Account (Supabase) -----------------------------------------------
// Everything below degrades to a no-op when supabaseClient is null (i.e.
// supabaseConfig is still blank), so the existing browser-only save/entitlement
// flow keeps working exactly as before until a real Supabase project is wired up.

function renderAccountPanel() {
  const signedIn = Boolean(state.user);
  if (els.accountSignedOut) els.accountSignedOut.style.display = signedIn ? "none" : "block";
  if (els.accountSignedIn) els.accountSignedIn.style.display = signedIn ? "block" : "none";
  if (els.accountEmailLabel) els.accountEmailLabel.textContent = state.user?.email || "";
  if (els.accountStatus && !signedIn) {
    els.accountStatus.textContent = supabaseClient
      ? "Not signed in. Saves and access stay in this browser only."
      : "Accounts are not set up on this deployment yet.";
  }
}

async function refreshSession() {
  if (!supabaseClient) {
    renderAccountPanel();
    return;
  }
  const { data } = await supabaseClient.auth.getSession();
  state.session = data?.session || null;
  state.user = state.session?.user || null;
  renderAccountPanel();
  if (state.user) await cloudPullAll();
}

function warnAccountsNotConfigured() {
  if (els.accountStatus) els.accountStatus.textContent = "Accounts are not set up on this deployment yet.";
}

async function handleSignUp() {
  if (!supabaseClient) return warnAccountsNotConfigured();
  const email = els.accountEmail?.value?.trim();
  const password = els.accountPassword?.value || "";
  if (!email || password.length < 6) {
    if (els.accountStatus) els.accountStatus.textContent = "Enter an email and a password of at least 6 characters.";
    return;
  }
  const { data, error } = await supabaseClient.auth.signUp({ email, password });
  if (error) {
    if (els.accountStatus) els.accountStatus.textContent = error.message;
    return;
  }
  if (!data.session) {
    if (els.accountStatus) els.accountStatus.textContent = "Check your email to confirm your account, then log in.";
    return;
  }
  state.session = data.session;
  state.user = data.session.user;
  renderAccountPanel();
  await syncLocalSavesToCloud();
}

async function handleSignIn() {
  if (!supabaseClient) return warnAccountsNotConfigured();
  const email = els.accountEmail?.value?.trim();
  const password = els.accountPassword?.value || "";
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    if (els.accountStatus) els.accountStatus.textContent = error.message;
    return;
  }
  state.session = data.session;
  state.user = data.session.user;
  renderAccountPanel();
  await cloudPullAll();
  if (els.accountStatus) els.accountStatus.textContent = "Signed in. Your saved squads, tactics and access are synced.";
}

async function handleSignOut() {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  state.session = null;
  state.user = null;
  renderAccountPanel();
  if (els.accountStatus) els.accountStatus.textContent = "Signed out. Saves and access now stay in this browser only.";
}

function cloudRowToItem(row) {
  return { ...row.payload, id: row.local_id };
}

async function cloudPullAll() {
  if (!cloudEnabled()) return;
  const { data: saves, error: savesError } = await supabaseClient
    .from("cloud_saves")
    .select("kind, local_id, payload")
    .eq("user_id", state.user.id);
  if (!savesError && saves) {
    state.savedSquadLists = saves.filter((row) => row.kind === "squad").map(cloudRowToItem);
    state.savedTransferLists = saves.filter((row) => row.kind === "transfer").map(cloudRowToItem);
    state.savedTactics = saves.filter((row) => row.kind === "tactic").map(cloudRowToItem);
    state.projects = saves.filter((row) => row.kind === "project").map(cloudRowToItem);
    persistSavedPlayerLists();
    persistProjects();
  }
  const { data: entitlementRow, error: entitlementError } = await supabaseClient
    .from("entitlements")
    .select("plan, source, code, expires_at, updated_at")
    .eq("user_id", state.user.id)
    .maybeSingle();
  if (!entitlementError && entitlementRow) {
    state.entitlement = {
      plan: entitlementRow.plan,
      source: entitlementRow.source,
      code: entitlementRow.code || "",
      updatedAt: entitlementRow.updated_at,
      expiresAt: entitlementRow.expires_at || undefined
    };
    persistEntitlement();
  }
  render();
}

async function cloudUpsertSave(kind, item) {
  if (!cloudEnabled() || !item) return;
  await supabaseClient.from("cloud_saves").upsert({
    user_id: state.user.id,
    kind,
    local_id: item.id,
    name: item.name || "",
    payload: item,
    updated_at: new Date().toISOString()
  }, { onConflict: "user_id,kind,local_id" });
}

async function cloudDeleteSave(kind, localId) {
  if (!cloudEnabled()) return;
  await supabaseClient.from("cloud_saves")
    .delete()
    .eq("user_id", state.user.id)
    .eq("kind", kind)
    .eq("local_id", localId);
}

async function cloudUpsertEntitlement(entitlement) {
  if (!cloudEnabled()) return;
  await supabaseClient.from("entitlements").upsert({
    user_id: state.user.id,
    plan: entitlement.plan,
    source: entitlement.source,
    code: entitlement.code || "",
    expires_at: entitlement.expiresAt || null,
    updated_at: new Date().toISOString()
  }, { onConflict: "user_id" });
}

async function syncLocalSavesToCloud() {
  if (!cloudEnabled()) return;
  if (els.accountStatus) els.accountStatus.textContent = "Syncing your local saves to your account...";
  const pushes = [
    ...state.savedSquadLists.map((item) => cloudUpsertSave("squad", item)),
    ...state.savedTransferLists.map((item) => cloudUpsertSave("transfer", item)),
    ...state.savedTactics.map((item) => cloudUpsertSave("tactic", item)),
    ...state.projects.map((item) => cloudUpsertSave("project", item))
  ];
  if (currentPlan() !== "free") pushes.push(cloudUpsertEntitlement(state.entitlement));
  await Promise.all(pushes);
  await cloudPullAll();
  if (els.accountStatus) els.accountStatus.textContent = "Local saves synced to your account.";
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function persistProjects() {
  localStorage.setItem(storageKey, JSON.stringify(state.projects));
}

function persistCustomProfiles() {
  localStorage.setItem(customProfilesKey, JSON.stringify(state.customProfiles));
}

function persistSavedPlayerLists() {
  localStorage.setItem(savedSquadListsKey, JSON.stringify(state.savedSquadLists));
  localStorage.setItem(savedTransferListsKey, JSON.stringify(state.savedTransferLists));
  localStorage.setItem(savedTacticsKey, JSON.stringify(state.savedTactics));
}

function projectPayload(name) {
  ensureTacticSlots();
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: name || "Untitled tactic project",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    players: cloneData(state.players),
    transferPlayers: cloneData(state.transferPlayers),
    savedSquadLists: cloneData(state.savedSquadLists),
    savedTransferLists: cloneData(state.savedTransferLists),
    savedTactics: cloneData(state.savedTactics),
    entitlement: cloneData(state.entitlement),
    creatorLeads: cloneData(state.creatorLeads),
    paymentLinks: cloneData(state.paymentLinks),
    tacticSlots: cloneData(state.tacticSlots),
    phase: state.phase
  };
}

function weightedScore(player, weights) {
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  if (!totalWeight) return 50;
  const raw = Object.entries(weights).reduce((sum, [attr, weight]) => sum + value(player, attr) * weight, 0);
  return Math.round((raw / totalWeight) * 5);
}

function canonicalRoleName(roleName) {
  const alias = roleNameAliases[roleName] || roleName;
  const allProfileNames = [
    ...Object.values(verifiedFm26RoleProfiles).flatMap((profiles) => Object.keys(profiles)),
    ...Object.values(phaseRoleAttributeProfiles).flatMap((profiles) => Object.keys(profiles))
  ];
  return allProfileNames.find((name) => normalise(name) === normalise(alias)) || alias;
}

function verifiedFm26RoleName(roleName, phase = state.phase) {
  const alias = fm26RoleAliases[roleName]?.[phase] || fm26RoleAliases[canonicalRoleName(roleName)]?.[phase] || roleName;
  const profiles = verifiedFm26RoleProfiles[phase] || {};
  return Object.keys(profiles).find((name) =>
    normalise(name) === normalise(alias) ||
    normalise(name) === normalise(roleName) ||
    normalise(name) === normalise(canonicalRoleName(roleName))
  );
}

function legacyRoleName(roleName) {
  const canonicalName = canonicalRoleName(roleName);
  return Object.keys(roleAttributeProfiles).find((name) =>
    normalise(name) === normalise(roleName) ||
    normalise(name) === normalise(canonicalName) ||
    normalise(roleNameAliases[name]) === normalise(roleName) ||
    normalise(roleNameAliases[roleName]) === normalise(name) ||
    normalise(name).includes(normalise(canonicalName)) ||
    normalise(canonicalName).includes(normalise(name))
  );
}

function dutyOptions(roleName) {
  if (verifiedFm26RoleName(roleName, state.phase) || verifiedFm26RoleName(roleName, "ip") || verifiedFm26RoleName(roleName, "oop")) {
    return ["Default"];
  }
  const canonicalName = canonicalRoleName(roleName);
  const direct = roleDutyOptions[roleName] || roleDutyOptions[canonicalName];
  if (direct) return direct;
  const legacyName = legacyRoleName(roleName);
  if (legacyName) return Object.keys(roleAttributeProfiles[legacyName]);
  return ["Support", "Attack", "Defend"];
}

function dutyAdjustedProfile(profile, duty) {
  const attackAttrs = ["Finishing", "OffTheBall", "Dribbling", "Flair", "Pace", "Acceleration", "Crossing", "Vision"];
  const supportAttrs = ["Passing", "Decisions", "Teamwork", "WorkRate", "Technique", "Composure", "Vision", "Stamina"];
  const defendAttrs = ["Tackling", "Marking", "Positioning", "Concentration", "Strength", "Heading", "Bravery", "Teamwork"];
  const coverAttrs = ["Positioning", "Pace", "Acceleration", "Anticipation", "Decisions", "Marking", "Tackling"];
  const dutyAttrs = {
    Attack: attackAttrs,
    Support: supportAttrs,
    Defend: defendAttrs,
    Stopper: ["Tackling", "Aggression", "Bravery", "Strength", "Heading", "Marking", "Positioning"],
    Cover: coverAttrs
  }[duty] || supportAttrs;
  const essential = [...new Set([...profile.key, ...profile.preferred.filter((attr) => dutyAttrs.includes(attr))])];
  const preferred = [...new Set([...profile.preferred, ...dutyAttrs.filter((attr) => !essential.includes(attr))])];
  return { key: essential, preferred };
}

function roleProfileKey(roleName, phase = state.phase, duty = "Support") {
  return `${phase}|${normalise(canonicalRoleName(roleName))}|${normalise(duty)}`;
}

function getDefaultRoleProfile(roleName, phase = state.phase, duty = "Support") {
  const verifiedName = verifiedFm26RoleName(roleName, phase);
  const verifiedProfile = verifiedName ? verifiedFm26RoleProfiles[phase]?.[verifiedName] : null;
  if (verifiedProfile) {
    return {
      essential: verifiedProfile.key,
      preferred: verifiedProfile.preferred
    };
  }

  const legacyName = legacyRoleName(roleName);
  const legacyProfile = legacyName ? roleAttributeProfiles[legacyName]?.[duty] : null;
  if (legacyProfile) {
    return {
      essential: legacyProfile.key,
      preferred: legacyProfile.preferred
    };
  }

  const canonicalName = canonicalRoleName(roleName);
  const directProfile = phaseRoleAttributeProfiles[phase]?.[canonicalName] || phaseRoleAttributeProfiles[phase]?.[roleName];
  if (directProfile) {
    return {
      essential: directProfile.key,
      preferred: directProfile.preferred
    };
  }

  const weightName = Object.keys(roleWeights).find((name) =>
    normalise(name) === normalise(canonicalName) ||
    normalise(name) === normalise(roleName) ||
    normalise(canonicalName).includes(normalise(name)) ||
    normalise(name).includes(normalise(canonicalName))
  );
  const sourceWeights = roleWeights[weightName] || { Decisions: 1, WorkRate: 1 };
  const entries = Object.entries(sourceWeights).sort((a, b) => b[1] - a[1]);
  const essential = entries
    .filter(([, weight]) => weight >= 1.05)
    .map(([attr]) => attr);
  const preferred = entries
    .filter(([attr]) => !essential.includes(attr))
    .map(([attr]) => attr);
  return {
    essential: essential.length ? essential : entries.slice(0, 2).map(([attr]) => attr),
    preferred: preferred.length ? preferred : entries.slice(2).map(([attr]) => attr)
  };
}

function cleanProfile(profile) {
  const essential = [...new Set((profile?.essential || []).map((attr) => String(attr).trim()).filter(Boolean))];
  const preferred = [...new Set((profile?.preferred || []).map((attr) => String(attr).trim()).filter((attr) => attr && !essential.includes(attr)))];
  return { essential, preferred };
}

function getRoleProfile(roleName, phase = state.phase, duty = "Support") {
  const key = roleProfileKey(roleName, phase, duty);
  return state.customProfiles[key] ? cleanProfile(state.customProfiles[key]) : getDefaultRoleProfile(roleName, phase, duty);
}

function roleImportanceWeights(roleName, phase = state.phase, duty = "Support") {
  const profile = getRoleProfile(roleName, phase, duty);
  return {
    ...Object.fromEntries(profile.essential.map((attr) => [attr, 3])),
    ...Object.fromEntries(profile.preferred.map((attr) => [attr, 1.5]))
  };
}

function positionFit(player, position) {
  const positions = String(player.Position || player.Pos || "").toUpperCase();
  if (!positions.trim()) return 0;
  const positionTokens = positions.split(/[,;/| ]+/).filter(Boolean);
  const aliases = positionAliases[position] || [position];
  if (aliases.some((alias) => positionTokens.includes(alias.replace(" ", "")))) return 8;
  if (position === "DC" && positions.includes("DM")) return 2;
  if ((position === "AML" || position === "AMR") && positions.includes("ST")) return 2;
  return -8;
}

function roleScore(player, role) {
  const weights = roleImportanceWeights(role[1], role[4], role[6]);
  return Math.max(1, Math.min(100, weightedScore(player, weights) + positionFit(player, role[0])));
}

function templateRoles(template, phase) {
  return template.slots.map((slot, index) => [
    phase === "oop" ? slot.oopPosition : slot.ipPosition,
    phase === "oop" ? slot.oopRole : slot.ipRole,
    phase === "oop" ? slot.oopX : slot.ipX,
    phase === "oop" ? slot.oopY : slot.ipY,
    phase,
    index,
    phase === "oop" ? slot.oopDuty : slot.ipDuty
  ]);
}

function assignPlayersToRoles(roles, players = state.players) {
  const used = new Set();
  return roles.map((role) => {
    const ranked = players
      .filter((player) => !used.has(player.Name))
      .map((player) => ({ player, score: roleScore(player, role) }))
      .sort((a, b) => b.score - a.score);
    const best = ranked[0] || { player: { Name: "No player", Position: "-" }, score: 0 };
    used.add(best.player.Name);
    return { role, ...best };
  });
}

function buildRole(position, role, phase, duty) {
  return [position, role, 50, 50, phase, -1, duty];
}

function roleLabel(role, includePhase = true) {
  return `${role[0]} - ${role[1]}${includePhase ? ` (${phaseLabels[role[4]]})` : ""}`;
}

function selectedRole() {
  return getActiveRoles()[Number(els.roleSelect.value || state.selectedSlot || 0)] || getActiveRoles()[0];
}

function average(numbers) {
  const usable = numbers.filter(Number.isFinite);
  return usable.length ? usable.reduce((sum, number) => sum + number, 0) / usable.length : 0;
}

function bestXi() {
  return assignPlayersToRoles(getActiveRoles());
}

function getActiveRoles() {
  ensureTacticSlots();
  return state.tacticSlots.map((slot, index) => [
    state.phase === "oop" ? slot.oopPosition : slot.ipPosition,
    state.phase === "oop" ? slot.oopRole : slot.ipRole,
    state.phase === "oop" ? slot.oopX : slot.ipX,
    state.phase === "oop" ? slot.oopY : slot.ipY,
    state.phase,
    index,
    state.phase === "oop" ? slot.oopDuty : slot.ipDuty
  ]);
}

function ensureTacticSlots() {
  if (!state.tacticSlots.length) {
    state.tacticSlots = defaultTacticSlots.map((slot) => normaliseSlot({ ...slot }));
  }
  state.tacticSlots = state.tacticSlots.map((slot) => normaliseSlot(slot));
  state.selectedSlot = Math.min(state.selectedSlot, Math.max(0, state.tacticSlots.length - 1));
}

function phaseRoleOptions(position, phase = state.phase) {
  const library = phase === "oop" ? oopRoleOptionsByPosition : ipRoleOptionsByPosition;
  return library[position] || library.MC;
}

function applyPositionDefaults(slot, phase, position) {
  if (phase === "oop") {
    slot.oopPosition = position;
    slot.oopRole = phaseRoleOptions(position, "oop")[0];
    slot.oopDuty = dutyOptions(slot.oopRole)[0];
    const snapped = snapToPosition(position, slot.oopX, slot.oopY);
    slot.oopX = snapped.x;
    slot.oopY = snapped.y;
    return;
  }
  slot.ipPosition = position;
  slot.ipRole = phaseRoleOptions(position, "ip")[0];
  slot.ipDuty = dutyOptions(slot.ipRole)[0];
  const snapped = snapToPosition(position, slot.ipX, slot.ipY);
  slot.ipX = snapped.x;
  slot.ipY = snapped.y;
}

function normaliseSlot(slot) {
  if (!slot.ipPosition) slot.ipPosition = slot.position || "MC";
  if (!slot.oopPosition) slot.oopPosition = slot.position || slot.ipPosition || "MC";
  if (!Number.isFinite(Number(slot.ipX))) slot.ipX = Number.isFinite(Number(slot.x)) ? Number(slot.x) : 50;
  if (!Number.isFinite(Number(slot.ipY))) slot.ipY = Number.isFinite(Number(slot.y)) ? Number(slot.y) : 50;
  if (!Number.isFinite(Number(slot.oopX))) slot.oopX = Number.isFinite(Number(slot.x)) ? Number(slot.x) : slot.ipX;
  if (!Number.isFinite(Number(slot.oopY))) slot.oopY = Number.isFinite(Number(slot.y)) ? Number(slot.y) : slot.ipY;
  const ipRoles = phaseRoleOptions(slot.ipPosition, "ip");
  const oopRoles = phaseRoleOptions(slot.oopPosition, "oop");
  if (slot.role && !slot.ipRole) slot.ipRole = roleNameAliases[slot.role] || slot.role;
  if (slot.role && !slot.oopRole) slot.oopRole = roleNameAliases[slot.role] || slot.role;
  if (slot.duty && !slot.ipDuty) slot.ipDuty = slot.duty;
  if (slot.duty && !slot.oopDuty) slot.oopDuty = slot.duty;
  if (!ipRoles.includes(slot.ipRole)) slot.ipRole = ipRoles[0];
  if (!oopRoles.includes(slot.oopRole)) slot.oopRole = oopRoles[0];
  if (!dutyOptions(slot.ipRole).includes(slot.ipDuty)) slot.ipDuty = dutyOptions(slot.ipRole)[0];
  if (!dutyOptions(slot.oopRole).includes(slot.oopDuty)) slot.oopDuty = dutyOptions(slot.oopRole)[0];
  const ipSnapped = snapToPosition(slot.ipPosition, slot.ipX, slot.ipY);
  const oopSnapped = snapToPosition(slot.oopPosition, slot.oopX, slot.oopY);
  const { role, duty, focus, ...cleanSlot } = slot;
  return { ...cleanSlot, ipX: ipSnapped.x, ipY: ipSnapped.y, oopX: oopSnapped.x, oopY: oopSnapped.y };
}

function snapToPosition(position, x, y) {
  const zones = snapZones[position] || snapZones.MC;
  return zones.reduce((best, zone) => {
    const distance = Math.hypot(zone.x - x, zone.y - y);
    return distance < best.distance ? { ...zone, distance } : best;
  }, { ...zones[0], distance: Infinity });
}

function nearestPitchZone(x, y) {
  return Object.entries(snapZones).flatMap(([position, zones]) =>
    zones.map((zone) => ({ position, ...zone, distance: Math.hypot(zone.x - x, zone.y - y) }))
  ).sort((a, b) => a.distance - b.distance)[0];
}

function averageTacticScore() {
  const xi = bestXi().filter((entry) => entry.score > 0);
  return xi.length ? Math.round(average(xi.map((entry) => entry.score))) : 0;
}

function scoreProject(project, phase = state.phase) {
  const currentSlots = state.tacticSlots;
  const currentPlayers = state.players;
  const currentTransferPlayers = state.transferPlayers;
  const currentPhase = state.phase;
  state.tacticSlots = cloneData(project.tacticSlots || []);
  state.players = cloneData(project.players || []);
  state.transferPlayers = cloneData(project.transferPlayers || []);
  state.phase = phase;
  ensureTacticSlots();
  const score = averageTacticScore();
  state.tacticSlots = currentSlots;
  state.players = currentPlayers;
  state.transferPlayers = currentTransferPlayers;
  state.phase = currentPhase;
  return score;
}

function currentProjectSnapshot() {
  return {
    name: els.projectName?.value || "Current tactic",
    players: cloneData(state.players),
    transferPlayers: cloneData(state.transferPlayers),
    tacticSlots: cloneData(state.tacticSlots),
    phase: state.phase
  };
}

function depthChart(limit = 6) {
  return getActiveRoles().map((role, index) => ({
    role,
    index,
    players: state.players
      .map((player) => ({ player, score: roleScore(player, role) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
  }));
}

function squadClusterScore(attrs) {
  if (!state.players.length) return 50;
  const bestValues = attrs.map((attr) => Math.max(...state.players.map((player) => value(player, attr))));
  return Math.round((average(bestValues) || 10) * 5);
}

function templateDepthScore(template) {
  if (!state.players.length) return 0;
  const roles = [...templateRoles(template, "ip"), ...templateRoles(template, "oop")];
  const secondOptions = roles.map((role) => {
    const ranked = state.players.map((player) => roleScore(player, role)).sort((a, b) => b - a);
    return ranked[1] || ranked[0] || 0;
  });
  return Math.round(average(secondOptions));
}

function templateCoveragePenalty(template) {
  const positions = template.slots.map((slot) => slot.ipPosition);
  const hasKeeper = positions.includes("GK");
  const centreBacks = positions.filter((position) => position === "DC").length;
  const widePlayers = positions.filter((position) => ["DR", "DL", "WBR", "WBL", "MR", "ML", "AMR", "AML"].includes(position)).length;
  const centralMidfield = positions.filter((position) => ["DM", "MC"].includes(position)).length;
  let penalty = 0;
  if (!hasKeeper) penalty += 12;
  if (centreBacks < 2) penalty += 10;
  if (widePlayers < 2) penalty += 7;
  if (centralMidfield < 2) penalty += 6;
  return penalty;
}

function evaluateTacticTemplate(template) {
  const ipXi = assignPlayersToRoles(templateRoles(template, "ip"));
  const oopXi = assignPlayersToRoles(templateRoles(template, "oop"));
  const roleFit = Math.round((average(ipXi.map((entry) => entry.score)) * 0.64) + (average(oopXi.map((entry) => entry.score)) * 0.36));
  const depth = templateDepthScore(template);
  const press = squadClusterScore(["WorkRate", "Stamina", "Aggression", "Anticipation", "Pace"]) * template.traits.press;
  const creativity = squadClusterScore(["Passing", "Vision", "Technique", "FirstTouch", "Composure"]) * template.traits.creativity;
  const defence = squadClusterScore(["Tackling", "Marking", "Positioning", "Concentration", "Strength"]) * template.traits.defence;
  const width = squadClusterScore(["Crossing", "Dribbling", "Pace", "Acceleration", "WorkRate"]) * template.traits.width;
  const balance = Math.round((press * 0.28) + (creativity * 0.22) + (defence * 0.28) + (width * 0.12) + (template.researchBias * 0.1));
  const total = Math.max(1, Math.min(100, Math.round((roleFit * 0.58) + (depth * 0.16) + (balance * 0.26) - templateCoveragePenalty(template))));
  const weakLinks = ipXi
    .map((entry, index) => ({ ...entry, index }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  return { template, total, roleFit, depth, balance, ipXi, oopXi, weakLinks };
}

function tacticRecommendations() {
  return tacticTemplates
    .map(evaluateTacticTemplate)
    .sort((a, b) => b.total - a.total);
}

function requiredImportAttributes() {
  ensureTacticSlots();
  const attrs = new Set(["Name", "Age", "Position"]);
  getActiveRoles().forEach((role) => {
    const profile = getRoleProfile(role[1], role[4], role[6]);
    [...profile.essential, ...profile.preferred].forEach((attr) => attrs.add(attr));
  });
  return [...attrs];
}

function importHealth(players = state.players) {
  if (!players.length) {
    return {
      label: "No squad loaded",
      quality: "Waiting",
      missingCount: 0,
      next: "Upload your FM export or try demo mode."
    };
  }
  const headers = new Set(players.flatMap((player) => Object.keys(player).map((key) => normalise(key))));
  const required = requiredImportAttributes();
  const missing = required.filter((attr) => !headers.has(normalise(attr)));
  const quality = missing.length <= 2 ? "Good" : missing.length <= 6 ? "Usable" : "Needs work";
  const next = missing.length <= 6 ? "Build or load your tactic." : "Check your FM export columns before judging ratings.";
  return { label: `${players.length} players detected`, quality, missingCount: missing.length, missing: missing.slice(0, 6), next };
}

function renderImportHealth() {
  if (!els.importHealth) return;
  const health = importHealth();
  els.importHealth.innerHTML = `
    <div><strong>${health.label}</strong><span>${health.quality}</span></div>
    <p>Missing attributes: ${health.missingCount}${health.missing?.length ? ` (${health.missing.join(", ")})` : ""}</p>
    <p>${health.next}</p>
  `;
}

function renderOnboardingWizard() {
  if (!els.onboardingWizard) return;
  const hasSquad = state.players.length > 0;
  const hasTactic = state.tacticSlots.length > 0;
  const hasResults = hasSquad && hasTactic;
  const statuses = { upload: hasSquad, tactic: hasTactic, results: hasResults };
  els.onboardingWizard.querySelectorAll(".wizard-step").forEach((step) => {
    const isDone = statuses[step.dataset.step];
    step.classList.toggle("done", Boolean(isDone));
    step.classList.toggle("active", !isDone && (
      step.dataset.step === "upload" ||
      (step.dataset.step === "tactic" && hasSquad) ||
      (step.dataset.step === "results" && hasSquad && hasTactic)
    ));
  });
}

function renderTemplateControls() {
  if (!els.templateSelect) return;
  const current = els.templateSelect.value || tacticTemplates[0]?.id;
  els.templateSelect.innerHTML = tacticTemplates.map((template) => `
    <option value="${template.id}" ${template.id === current ? "selected" : ""}>${template.name}</option>
  `).join("");
}

function completeDemoPlayers(players) {
  const required = new Set([
    ...requiredImportAttributes(),
    ...fmAttributeColumns.map(canonicalHeader)
  ]);
  return cloneData(players).map((player) => {
    const completed = { ...player };
    required.forEach((attr) => {
      if (!["Name", "Age", "Position", "Club", "Nationality", "Value", "Wage"].includes(attr) && completed[attr] === undefined) {
        completed[attr] = 10;
      }
    });
    return completed;
  });
}

function applyTemplate(templateId = els.templateSelect?.value, shouldRender = true) {
  const template = tacticTemplates.find((item) => item.id === templateId);
  if (!template) return;
  state.tacticSlots = template.slots.map((slot) => normaliseSlot({ ...slot }));
  state.phase = "ip";
  state.selectedSlot = 0;
  if (els.tacticSaveStatus) els.tacticSaveStatus.textContent = `Loaded template ${template.name}.`;
  if (!shouldRender) return;
  render();
  document.querySelector(".tab[data-view='overview']")?.click();
}

function loadDemoMode() {
  applyTemplate("433-gegenpress", false);
  state.players = completeDemoPlayers(samplePlayers);
  state.transferPlayers = completeDemoPlayers(sampleTransferPlayers);
  if (els.importStatus) els.importStatus.textContent = `Demo loaded: ${state.players.length} squad players.`;
  if (els.transferStatus) els.transferStatus.textContent = `Demo loaded: ${state.transferPlayers.length} transfer targets.`;
  if (els.tacticSaveStatus) els.tacticSaveStatus.textContent = "Demo tactic loaded.";
  render();
  document.querySelector(".tab[data-view='overview']")?.click();
}

function reportSummaryData(xi = bestXi()) {
  const scored = xi.filter((entry) => entry.score > 0);
  const sortedStrong = scored.slice().sort((a, b) => b.score - a.score);
  const sortedWeak = scored.slice().sort((a, b) => a.score - b.score);
  const score = state.players.length ? averageTacticScore() : 0;
  const weak = sortedWeak[0];
  const transferNeed = weak ? `${weak.role[0]} ${weak.role[1]}` : "Load squad";
  return {
    score,
    best: sortedStrong[0],
    weak,
    transferNeed,
    depthCount: state.tacticSlots.length,
    riskCount: currentTacticRiskWarnings().length
  };
}

function renderResultScreen(xi = bestXi()) {
  if (!els.resultScreen) return;
  if (!state.players.length && state.sharedReport) {
    if (els.resultStatusTag) els.resultStatusTag.textContent = "Shared report";
    els.resultScreen.innerHTML = `
      <article class="result-card result-primary">
        <span>Shared squad fit</span>
        <strong>${state.sharedReport.score || 0}/100</strong>
        <p>Report created ${state.sharedReport.created || "recently"}.</p>
      </article>
      <article class="result-card">
        <span>Best role fit</span>
        <strong>${state.sharedReport.best || "Not included"}</strong>
        <p>Open demo mode or upload your own squad to compare.</p>
      </article>
      <article class="result-card">
        <span>Weakest role</span>
        <strong>${state.sharedReport.weak || "Not included"}</strong>
        <p>This is the clearest upgrade area in the shared report.</p>
      </article>
      <article class="result-card">
        <span>Scout next</span>
        <strong>${state.sharedReport.transferNeed || "Not included"}</strong>
        <p>${state.sharedReport.roles || 0} tactic roles were included.</p>
      </article>
    `;
    return;
  }
  if (!state.players.length) {
    if (els.resultStatusTag) els.resultStatusTag.textContent = "Start here";
    els.resultScreen.innerHTML = `
      <article class="result-card result-primary">
        <span>No squad loaded yet</span>
        <strong>Try demo mode or upload your FM export.</strong>
        <p>Once a squad is loaded, this becomes your quick read: overall fit, strongest role, weakest role and transfer priority.</p>
      </article>
    `;
    return;
  }
  const report = reportSummaryData(xi);
  if (els.resultStatusTag) els.resultStatusTag.textContent = `${report.score}/100 fit`;
  els.resultScreen.innerHTML = `
    <article class="result-card result-primary">
      <span>Overall squad fit</span>
      <strong>${report.score}/100</strong>
      <p>${report.riskCount ? `${report.riskCount} practical risk warning${report.riskCount === 1 ? "" : "s"} flagged.` : "No major tactical risks flagged."}</p>
    </article>
    <article class="result-card">
      <span>Best role fit</span>
      <strong>${report.best ? `${report.best.player.Name} (${report.best.score})` : "No fit yet"}</strong>
      <p>${report.best ? roleLabel(report.best.role) : "Load a squad and tactic."}</p>
    </article>
    <article class="result-card">
      <span>Weakest role</span>
      <strong>${report.weak ? `${roleLabel(report.weak.role)} (${report.weak.score})` : "No weak role"}</strong>
      <p>${report.weak ? `${report.weak.player.Name} is currently the best fit there.` : "Every role is covered."}</p>
    </article>
    <article class="result-card">
      <span>Scout next</span>
      <strong>${report.transferNeed}</strong>
      <p>Use Scouting to rank current players or transfer targets for this role.</p>
    </article>
  `;
}

async function copyShareLink() {
  const report = reportSummaryData(bestXi());
  const payload = {
    score: report.score,
    best: report.best ? `${report.best.player.Name} as ${roleLabel(report.best.role)} (${report.best.score})` : "No squad loaded",
    weak: report.weak ? `${roleLabel(report.weak.role)} (${report.weak.score})` : "No squad loaded",
    transferNeed: report.transferNeed,
    roles: report.depthCount,
    created: new Date().toISOString().slice(0, 10)
  };
  const encoded = encodeURIComponent(JSON.stringify(payload));
  const url = `${window.location.origin}${window.location.pathname}?v=usability-flow#report=${encoded}`;
  try {
    await navigator.clipboard.writeText(url);
    if (els.importStatus) els.importStatus.textContent = "Shareable report link copied.";
  } catch {
    downloadText("fm26-share-link.txt", url);
  }
}

function downloadReportSummary() {
  const report = reportSummaryData(bestXi());
  const risks = currentTacticRiskWarnings();
  const lines = [
    "FM26 Squad Fit Report",
    "",
    `Overall fit: ${state.players.length ? `${report.score}/100` : "No squad loaded"}`,
    `Roles in tactic: ${report.depthCount}`,
    `Best role fit: ${report.best ? `${report.best.player.Name} as ${roleLabel(report.best.role)} (${report.best.score})` : "No squad loaded"}`,
    `Weakest role: ${report.weak ? `${roleLabel(report.weak.role)} with ${report.weak.player.Name} (${report.weak.score})` : "No squad loaded"}`,
    `Top transfer need: ${report.transferNeed}`,
    "",
    "Risk warnings:",
    ...(risks.length ? risks.map(([title, body]) => `- ${title}: ${body}`) : ["- No major risks flagged."]),
    "",
    "Best XI:",
    ...bestXi().map(({ role, player, score }, index) => `${index + 1}. ${roleLabel(role)} - ${player.Name || "No player"} (${score})`)
  ];
  downloadText("fm26-squad-fit-report.txt", lines.join("\n"));
}

function render() {
  ensureTacticSlots();
  const roles = getActiveRoles();
  if (els.phaseSelect) els.phaseSelect.value = state.phase;
  els.roleSelect.innerHTML = roles.map((role, index) => `<option value="${index}" ${index === state.selectedSlot ? "selected" : ""}>${index + 1}. ${roleLabel(role)}</option>`).join("");

  els.squadTitle.textContent = state.players.length ? "Imported squad analysis" : "No squad loaded";
  els.playerCount.textContent = state.players.length;
  els.avgAge.textContent = state.players.length ? average(state.players.map((player) => Number(player.Age))).toFixed(1) : "-";
  els.systemTag.textContent = `${roles.length} placed roles`;

  els.tacticScore.textContent = state.players.length ? averageTacticScore() : "-";
  els.confidenceTag.textContent = state.players.length ? `${averageTacticScore()}/100 squad fit` : "Load a squad";

  renderTacticBuilder();
  renderSavedPlayerLists();
  renderSavedTactics();
  renderTemplateControls();
  renderImportHealth();
  renderOnboardingWizard();

  if (state.activeView === "overview") {
    const xi = bestXi();
    renderResultScreen(xi);
    renderPitch(xi);
    renderInsights(xi);
    renderWeaknessReport(xi);
    renderRiskWarnings();
    renderSelectedSlotDepth();
    return;
  }

  if (state.activeView === "recommend") {
    renderTacticRecommendation();
    renderTacticLibraryMatches();
    return;
  }

  if (state.activeView === "roles") {
    renderBestXi();
    renderRoleRanking();
    renderCalculationGuide();
    return;
  }

  if (state.activeView === "depth") {
    renderDepthChart();
    renderSelectedSlotDepth();
    return;
  }

  if (state.activeView === "scouting") {
    renderScoutTargetControls();
    renderScouting();
    renderTransferCompare();
    renderCustomWeightEditor();
    return;
  }

  if (state.activeView === "reports") {
    renderProjects();
    renderReportSummary();
    renderSavesDashboard();
    return;
  }

  if (state.activeView === "business") {
    renderBusinessTools();
    return;
  }

  if (state.activeView === "data") {
    renderTable();
  }
}

function renderTacticBuilder() {
  ensureTacticSlots();
  els.tacticBuilder.innerHTML = state.tacticSlots.map((slot, index) => {
    const ipOptions = phaseRoleOptions(slot.ipPosition, "ip");
    const oopOptions = phaseRoleOptions(slot.oopPosition, "oop");
    return `
    <article class="tactic-role-card ${index === state.selectedSlot ? "selected-slot" : ""}" data-slot-index="${index}">
      <div>
        <strong>${index + 1}. IP ${slot.ipPosition} / OOP ${slot.oopPosition}</strong>
        <p class="muted">IP: ${slot.ipRole} / OOP: ${slot.oopRole}</p>
      </div>
      <div class="slot-controls">
        <select class="ip-position-picker" data-slot-index="${index}" aria-label="In possession position">
          ${Object.keys(ipRoleOptionsByPosition).map((position) => `<option value="${position}" ${position === slot.ipPosition ? "selected" : ""}>${position}</option>`).join("")}
        </select>
        <select class="ip-role-picker" data-slot-index="${index}" aria-label="In possession role">
          ${ipOptions.map((option) => `<option value="${option}" ${option === slot.ipRole ? "selected" : ""}>${option}</option>`).join("")}
        </select>
        <select class="oop-position-picker" data-slot-index="${index}" aria-label="Out of possession position">
          ${Object.keys(oopRoleOptionsByPosition).map((position) => `<option value="${position}" ${position === slot.oopPosition ? "selected" : ""}>${position}</option>`).join("")}
        </select>
        <select class="oop-role-picker" data-slot-index="${index}" aria-label="Out of possession role">
          ${oopOptions.map((option) => `<option value="${option}" ${option === slot.oopRole ? "selected" : ""}>${option}</option>`).join("")}
        </select>
        <button class="remove-slot-btn" type="button" data-slot-index="${index}" ${state.tacticSlots.length <= 1 ? "disabled" : ""}>Remove</button>
      </div>
    </article>
  `;
  }).join("");

  document.querySelectorAll(".tactic-role-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedSlot = Number(card.dataset.slotIndex);
      render();
    });
  });
  document.querySelectorAll(".slot-controls select, .slot-controls button").forEach((control) => {
    control.addEventListener("click", (event) => event.stopPropagation());
    control.addEventListener("pointerdown", (event) => event.stopPropagation());
  });
  document.querySelectorAll(".ip-position-picker").forEach((picker) => {
    picker.addEventListener("change", () => {
      const slot = state.tacticSlots[Number(picker.dataset.slotIndex)];
      applyPositionDefaults(slot, "ip", picker.value);
      render();
    });
  });
  document.querySelectorAll(".oop-position-picker").forEach((picker) => {
    picker.addEventListener("change", () => {
      const slot = state.tacticSlots[Number(picker.dataset.slotIndex)];
      applyPositionDefaults(slot, "oop", picker.value);
      render();
    });
  });
  document.querySelectorAll(".ip-role-picker").forEach((picker) => {
    picker.addEventListener("change", () => {
      const slot = state.tacticSlots[Number(picker.dataset.slotIndex)];
      slot.ipRole = picker.value;
      slot.ipDuty = dutyOptions(slot.ipRole)[0];
      render();
    });
  });
  document.querySelectorAll(".oop-role-picker").forEach((picker) => {
    picker.addEventListener("change", () => {
      const slot = state.tacticSlots[Number(picker.dataset.slotIndex)];
      slot.oopRole = picker.value;
      slot.oopDuty = dutyOptions(slot.oopRole)[0];
      render();
    });
  });
  document.querySelectorAll(".remove-slot-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      state.tacticSlots.splice(Number(button.dataset.slotIndex), 1);
      render();
    });
  });
}

function renderPitch(selection) {
  els.pitch.innerHTML = selection.map(({ role, player, score }) => `
    <button class="shirt tactic-marker ${role[5] === state.selectedSlot ? "active-marker" : ""}" type="button" data-slot-index="${role[5]}" style="left:${role[2]}%; top:${role[3]}%">
      <strong>${role[0]} ${role[4].toUpperCase()}</strong>
      <span>${shortName(player.Name)}</span>
      <b>${score}</b>
    </button>
  `).join("");
  bindPitchDrag();
}

function bindPitchDrag() {
  document.querySelectorAll(".tactic-marker").forEach((marker) => {
    marker.addEventListener("click", () => {
      state.selectedSlot = Number(marker.dataset.slotIndex);
      render();
    });
    marker.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const index = Number(marker.dataset.slotIndex);
      state.selectedSlot = index;
      marker.setPointerCapture(event.pointerId);
      const move = (moveEvent) => {
        const rect = els.pitch.getBoundingClientRect();
        const x = Math.max(7, Math.min(93, ((moveEvent.clientX - rect.left) / rect.width) * 100));
        const y = Math.max(7, Math.min(93, ((moveEvent.clientY - rect.top) / rect.height) * 100));
        const slot = state.tacticSlots[index];
        if (state.phase === "oop") {
          slot.oopX = Math.round(x);
          slot.oopY = Math.round(y);
          marker.style.left = `${slot.oopX}%`;
          marker.style.top = `${slot.oopY}%`;
        } else {
          slot.ipX = Math.round(x);
          slot.ipY = Math.round(y);
          marker.style.left = `${slot.ipX}%`;
          marker.style.top = `${slot.ipY}%`;
        }
      };
      const up = () => {
        const slot = state.tacticSlots[index];
        const activeX = state.phase === "oop" ? slot.oopX : slot.ipX;
        const activeY = state.phase === "oop" ? slot.oopY : slot.ipY;
        const snap = nearestPitchZone(activeX, activeY);
        if (state.phase === "oop") {
          slot.oopX = snap.x;
          slot.oopY = snap.y;
          if (slot.oopPosition !== snap.position) applyPositionDefaults(slot, "oop", snap.position);
        } else {
          slot.ipX = snap.x;
          slot.ipY = snap.y;
          if (slot.ipPosition !== snap.position) applyPositionDefaults(slot, "ip", snap.position);
        }
        marker.removeEventListener("pointermove", move);
        marker.removeEventListener("pointerup", up);
        marker.removeEventListener("pointercancel", up);
        render();
      };
      marker.addEventListener("pointermove", move);
      marker.addEventListener("pointerup", up);
      marker.addEventListener("pointercancel", up);
    });
  });
}

function shortName(name) {
  const parts = String(name || "-").split(" ");
  return parts.length > 1 ? `${parts[0][0]}. ${parts.slice(1).join(" ")}` : parts[0];
}

function renderInsights(xi = bestXi()) {
  const weakRoles = xi.filter((entry) => entry.score && entry.score < 68).sort((a, b) => a.score - b.score);
  const strongRoles = xi.filter((entry) => entry.score >= 75).sort((a, b) => b.score - a.score);
  const score = state.players.length ? averageTacticScore() : 0;
  const insights = [
    [`Overall tactic fit`, state.players.length ? `${score}/100 for the current squad against your selected roles.` : "Load a squad to score your tactic."],
    [`Best covered role`, strongRoles[0] ? `${roleLabel(strongRoles[0].role)}: ${strongRoles[0].player.Name} (${strongRoles[0].score})` : "No role has reached 75 yet."],
    [`Biggest upgrade need`, weakRoles[0] ? `${roleLabel(weakRoles[0].role)} currently scores ${weakRoles[0].score}.` : "No weak role under 68 detected."],
    [`Scouting priority`, weakRoles.length ? "Scout the weakest roles first, using the same role score model." : "Use scouting to add depth rather than fix a tactical hole."]
  ];

  els.insights.innerHTML = insights.map(([title, body]) => `
    <article class="insight">
      <div>
        <strong>${title}</strong>
        <p class="muted">${body}</p>
      </div>
    </article>
  `).join("");
}

function missingRoleAttributes(player, role, limit = 5) {
  const profile = getRoleProfile(role[1], role[4], role[6]);
  return [...profile.essential, ...profile.preferred]
    .map((attr) => ({
      attr,
      score: value(player, attr),
      target: profile.essential.includes(attr) ? 13 : 12,
      type: profile.essential.includes(attr) ? "green" : "blue"
    }))
    .filter((item) => item.score < item.target)
    .sort((a, b) => (b.target - b.score) - (a.target - a.score))
    .slice(0, limit);
}

function renderWeaknessReport(xi = bestXi()) {
  if (!els.weaknessReport) return;
  const rows = xi
    .filter((entry) => entry.score > 0)
    .sort((a, b) => a.score - b.score)
    .slice(0, 4);
  els.weaknessReport.innerHTML = rows.length ? rows.map(({ role, player, score }) => {
    const missing = missingRoleAttributes(player, role, 4);
    return `
      <article class="rank-row">
        <div>
          <strong>${roleLabel(role)} - ${score}/100</strong>
          <p class="muted">${player.Name || "No player"}${missing.length ? ` needs ${missing.map((item) => `${item.attr} ${item.score}`).join(", ")}` : " is mostly covered for this role."}</p>
        </div>
        <div class="score">${score}</div>
      </article>
    `;
  }).join("") : `<article class="insight"><div><strong>Load a squad</strong><p class="muted">Weaknesses appear after your squad is imported.</p></div></article>`;
}

function currentTacticRiskWarnings() {
  if (!state.players.length) return [];
  const roles = getActiveRoles();
  const xi = bestXi();
  const warnings = [];
  const score = averageTacticScore();
  const highPressRoles = roles.filter((role) => /Pressing|Tracking|Winger|Wing-Back|Channel/.test(role[1])).length;
  const wideRoles = roles.filter((role) => ["DR", "DL", "WBR", "WBL", "MR", "ML", "AMR", "AML"].includes(role[0])).length;
  const centreBackPace = average(xi.filter((entry) => ["DC", "DR", "DL"].includes(entry.role[0])).map((entry) => value(entry.player, "Pace")));
  const stamina = squadClusterScore(["Stamina", "WorkRate", "Pace"]);
  const creativity = squadClusterScore(["Passing", "Vision", "Technique", "Composure"]);
  const defending = squadClusterScore(["Tackling", "Marking", "Positioning", "Concentration"]);
  if (score < 65) warnings.push(["Low tactic fit", `Current Best XI averages ${score}/100. Consider applying a recommended tactic before spending on transfers.`]);
  if (highPressRoles >= 5 && stamina < 62) warnings.push(["Pressing risk", `This shape asks for pressing legs, but squad athletic/work-rate score is ${stamina}/100.`]);
  if (centreBackPace && centreBackPace < 11.5) warnings.push(["Back line pace", `Defensive line pace averages ${centreBackPace.toFixed(1)}. Avoid aggressive lines unless the OOP roles protect space.`]);
  if (wideRoles >= 4 && squadClusterScore(["Crossing", "Dribbling", "Stamina", "Pace"]) < 62) warnings.push(["Width risk", "Wide-role demand is high, but crossing/dribbling/stamina depth looks weak."]);
  if (creativity < 60) warnings.push(["Chance creation", `Creative base is ${creativity}/100. Prefer simpler/direct templates or recruit passing/vision.`]);
  if (defending < 60) warnings.push(["Defensive spine", `Defensive attribute base is ${defending}/100. Prioritise centre-back/DM upgrades.`]);
  return warnings.slice(0, 5);
}

function renderRiskWarnings() {
  if (!els.riskWarnings) return;
  const warnings = currentTacticRiskWarnings();
  els.riskWarnings.innerHTML = warnings.length ? warnings.map(([title, body]) => `
    <article class="insight">
      <div>
        <strong>${title}</strong>
        <p class="muted">${body}</p>
      </div>
    </article>
  `).join("") : `<article class="insight"><div><strong>No major risks flagged</strong><p class="muted">${state.players.length ? "Your current shape passes the main squad-balance checks." : "Load a squad to see tactic warnings."}</p></div></article>`;
}

function renderBestXi() {
  if (!state.players.length) {
    els.bestXi.innerHTML = `<article class="insight"><div><strong>No squad loaded yet</strong><p class="muted">Upload your FM export or try demo mode to see the best XI for this tactic.</p></div></article>`;
    return;
  }
  els.bestXi.innerHTML = bestXi().map(({ role, player, score }) => `
    <article class="role-row">
      <div>
        <strong>${roleLabel(role)}</strong>
        <p class="muted">${player.Name} - ${player.Position || "-"}</p>
      </div>
      <div class="score">${score}</div>
    </article>
  `).join("");
}

function renderRoleRanking() {
  const role = getActiveRoles()[Number(els.roleSelect.value || 0)];
  els.roleTag.textContent = roleLabel(role);
  if (!state.players.length) {
    els.roleRanking.innerHTML = `<article class="insight"><div><strong>No squad loaded yet</strong><p class="muted">Upload a squad or try demo mode to rank players for ${roleLabel(role)}.</p></div></article>`;
    renderCalculationGuide();
    return;
  }
  const rows = state.players
    .map((player) => ({ player, score: roleScore(player, role) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  els.roleRanking.innerHTML = rows.map(({ player, score }) => `
    <article class="rank-row">
      <div>
        <strong>${player.Name}</strong>
        <p class="muted">${player.Position || "-"} - Age ${player.Age || "-"}</p>
      </div>
      <div class="score">${score}</div>
    </article>
  `).join("");
  renderCalculationGuide();
}

function renderDepthChart() {
  const chart = depthChart(hasAccess("pro") ? 6 : 3);
  els.depthChart.innerHTML = chart.length ? chart.map(({ role, players }, roleIndex) => `
    <article class="depth-card depth-card-compact">
      <div class="depth-head">
        <div>
          <strong>${roleIndex + 1}. ${role[0]} - ${role[1]}</strong>
          <p class="muted">${phaseLabels[role[4]]}</p>
        </div>
        <div class="depth-primary">
          <span>${players[0]?.player?.Name || "No player loaded"}</span>
          <b>${players[0]?.score || 0}</b>
        </div>
      </div>
      ${players.length ? `
        <div class="depth-backups">
          ${players.slice(1, 3).map(({ player, score }, index) => `
            <span>${index + 2}. ${player.Name || "Unnamed player"} <b>${score}</b></span>
          `).join("") || `<span>No backup options loaded</span>`}
        </div>
        ${hasAccess("pro") ? `<details class="depth-more">
          <summary>Show full depth list</summary>
          <ol class="depth-list">
            ${players.map(({ player, score }, index) => `
              <li>
                <span class="depth-rank">${index + 1}</span>
                <span>
                  <strong>${player.Name || "Unnamed player"}</strong>
                  <small>${player.Position || player.Pos || "-"} - Age ${player.Age || "-"}</small>
                </span>
                <b>${score}</b>
              </li>
            `).join("")}
          </ol>
        </details>` : gateMessage("Full depth lists are Pro", "Free mode shows the starter and two backups. Upgrade for complete depth rows across every slot.", "pro")}
      ` : `<div class="depth-backups"><span>No squad loaded yet. Upload your FM export or try demo mode to fill this role.</span></div>`}
    </article>
  `).join("") : `<article class="insight"><div><strong>No tactic slots yet</strong><p class="muted">Apply a tactic template or add positions to build your depth chart.</p></div></article>`;
  bindGateButtons();
}

function renderSelectedSlotDepth() {
  const role = getActiveRoles()[state.selectedSlot];
  if (!role) {
    els.selectedSlotTag.textContent = "No slot";
    els.selectedSlotDepth.innerHTML = `<article class="insight"><div><strong>No slot selected</strong><p class="muted">Tap a pitch marker to view its depth list.</p></div></article>`;
    return;
  }
  els.selectedSlotTag.textContent = roleLabel(role);
  const players = state.players
    .map((player) => ({ player, score: roleScore(player, role) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  els.selectedSlotDepth.innerHTML = players.length ? players.map(({ player, score }, index) => `
    <article class="rank-row">
      <div>
        <strong>${index + 1}. ${player.Name}</strong>
        <p class="muted">${player.Position || player.Pos || "-"} - Age ${player.Age || "-"}</p>
      </div>
      <div class="score">${score}</div>
    </article>
  `).join("") : `<article class="insight"><div><strong>No players loaded</strong><p class="muted">Load a squad to see depth for this slot.</p></div></article>`;
}

function renderTacticRecommendation() {
  if (!els.tacticRecommendation) return;
  if (!state.players.length) {
    els.recommendTag.textContent = "Load a squad";
    els.tacticRecommendation.innerHTML = `<article class="insight"><div><strong>Load a squad first</strong><p class="muted">Try demo mode to preview recommendations instantly, or upload your FM export to score templates against your save.</p></div></article>`;
    return;
  }
  const recommendations = tacticRecommendations();
  const best = recommendations[0];
  els.recommendTag.textContent = best ? `${best.total}/100 best template` : "Load a squad";

  els.tacticRecommendation.innerHTML = recommendations.map((result, index) => `
    <article class="recommend-card ${index === 0 ? "best-template" : ""}">
      <div class="recommend-head">
        <div>
          <strong>${index + 1}. ${result.template.name}</strong>
          <p class="muted">${result.template.style}</p>
        </div>
        <div class="score">${result.total}</div>
      </div>
      <div class="recommend-metrics">
        <span>Role fit ${result.roleFit}</span>
        <span>Depth ${result.depth}</span>
        <span>Balance ${result.balance}</span>
        <span>Pattern ${result.template.researchBias}</span>
      </div>
      <div class="recommend-xi">
        ${result.ipXi.slice(0, 11).map(({ role, player, score }) => `
          <span>${role[0]} ${role[1]}: <b>${player.Name || "No player"}</b> ${score}</span>
        `).join("")}
      </div>
      <p class="muted">Weakest fits: ${result.weakLinks.map(({ role, player, score }) => `${role[0]} ${role[1]} (${player.Name || "No player"} ${score})`).join(", ")}</p>
    </article>
  `).join("");
}

function tacticLibraryRecommendations() {
  return tacticLibrary
    .map((item) => {
      const template = tacticTemplates.find((candidate) => candidate.id === item.templateId) || tacticTemplates[0];
      const result = evaluateTacticTemplate(template);
      const sourceBias = item.source === "FM-Arena" ? 4 : item.source === "FM Scout" ? 3 : 2;
      return { ...item, template, result, matchScore: Math.min(100, result.total + sourceBias) };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

function renderTacticLibraryMatches() {
  if (!els.tacticLibraryMatches) return;
  if (!state.players.length) {
    if (els.libraryTag) els.libraryTag.textContent = "Load a squad";
    els.tacticLibraryMatches.innerHTML = `<article class="insight"><div><strong>Load a squad first</strong><p class="muted">External tactic matches need your squad attributes.</p></div></article>`;
    return;
  }
  const matches = tacticLibraryRecommendations();
  if (els.libraryTag) els.libraryTag.textContent = `${matches[0]?.matchScore || 0}/100 best link`;
  els.tacticLibraryMatches.innerHTML = matches.map((match, index) => `
    <article class="recommend-card ${index === 0 ? "best-template" : ""}">
      <div class="recommend-head">
        <div>
          <strong>${match.name}</strong>
          <p class="muted">${match.source} - closest internal template: ${match.template.name}</p>
        </div>
        <div class="score">${match.matchScore}</div>
      </div>
      <div class="recommend-metrics">
        <span>Squad fit ${match.result.roleFit}</span>
        <span>Depth ${match.result.depth}</span>
        <span>Risk balance ${match.result.balance}</span>
      </div>
      <p class="muted">${match.note}</p>
      <p><a href="${match.url}" target="_blank" rel="noreferrer">Open ${match.source} tactics</a></p>
    </article>
  `).join("");
}

function renderCalculationGuide() {
  const role = selectedRole();
  const profile = getRoleProfile(role[1], role[4], role[6]);
  const defaultProfile = getDefaultRoleProfile(role[1], role[4], role[6]);
  const weights = roleImportanceWeights(role[1], role[4], role[6]);
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  const hasCustomProfile = Boolean(state.customProfiles[roleProfileKey(role[1], role[4], role[6])]);
  const bestRows = state.players
    .map((player) => ({
      player,
      attributeScore: weightedScore(player, weights),
      positionBonus: positionFit(player, role[0]),
      score: roleScore(player, role)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  els.calcRoleTag.textContent = roleLabel(role);
  els.calculationGuide.innerHTML = `
    <div class="formula-grid">
      <article>
        <strong>Role fit formula</strong>
        <p>Score = key and preferred role attributes converted to a 1-100 fit, plus a position-fit adjustment.</p>
        <p class="muted">Green/key attributes are weighted 3x. Blue/preferred attributes are weighted 1.5x. The default lists now follow public FM26 key/preferred role attributes where available, then your custom edits can override the selected role.</p>
        <p class="muted">${hasCustomProfile ? "Custom weighting is active for this role." : "Verified FM26 default weighting is active where this role has a public profile."} Exact SI internal weighting is not bundled.</p>
      </article>
      <article>
        <strong>Green key attributes</strong>
        <div class="weight-list">
          ${profile.essential.map((attr) => `<span class="key-weight">${attr}: 3x</span>`).join("")}
        </div>
        <strong class="preferred-title">Blue preferred attributes</strong>
        <div class="weight-list">
          ${profile.preferred.map((attr) => `<span class="preferred-weight">${attr}: 1.5x</span>`).join("") || `<span class="preferred-weight">None</span>`}
        </div>
        <p class="muted">Total weight for ${phaseLabels[role[4]]}: ${totalWeight.toFixed(1)}. Missing attributes default to 10 until the FM export includes them.</p>
        <p class="muted">Default starts as ${defaultProfile.essential.length} green and ${defaultProfile.preferred.length} blue attributes.</p>
      </article>
      <article>
        <strong>Top examples from loaded squad</strong>
        ${bestRows.length ? bestRows.map(({ player, attributeScore, positionBonus, score }) => `
          <p>${player.Name}: ${score} <span class="muted">(attributes ${attributeScore}, position ${positionBonus >= 0 ? "+" : ""}${positionBonus})</span></p>
        `).join("") : `<p class="muted">Load a squad to see live examples.</p>`}
      </article>
    </div>
  `;
}

function renderScoutTargetControls() {
  if (!els.scoutPhase || !els.scoutPosition || !els.scoutRole) return;
  const phase = state.scoutTarget.phase || "ip";
  const positionLibrary = phase === "oop" ? oopRoleOptionsByPosition : ipRoleOptionsByPosition;
  const positions = Object.keys(positionLibrary);
  if (!positions.includes(state.scoutTarget.position)) state.scoutTarget.position = positions[0];
  const roleOptions = phaseRoleOptions(state.scoutTarget.position, phase);
  if (!roleOptions.includes(state.scoutTarget.role)) state.scoutTarget.role = roleOptions[0];
  state.scoutTarget.duty = "Default";

  els.scoutPhase.value = phase;
  els.scoutPosition.innerHTML = positions.map((position) => `<option value="${position}" ${position === state.scoutTarget.position ? "selected" : ""}>${position}</option>`).join("");
  els.scoutRole.innerHTML = roleOptions.map((role) => `<option value="${role}" ${role === state.scoutTarget.role ? "selected" : ""}>${role}</option>`).join("");
  els.scoutTargetTag.textContent = `${state.scoutTarget.position} - ${state.scoutTarget.role}`;
}

function renderScouting() {
  els.minScoreValue.textContent = els.minScore.value;
  const maxAge = Number(els.maxAge.value);
  const minScore = Number(els.minScore.value);
  const targetRole = buildRole(state.scoutTarget.position, state.scoutTarget.role, state.scoutTarget.phase, state.scoutTarget.duty);
  const profile = getRoleProfile(targetRole[1], targetRole[4], targetRole[6]);
  const sourcePlayers = state.transferPlayers.length ? state.transferPlayers : state.players;
  const sourceLabel = state.transferPlayers.length ? "transfer shortlist" : "current squad";
  if (els.scoutSourceTitle) {
    els.scoutSourceTitle.textContent = state.transferPlayers.length
      ? `Ranking ${state.transferPlayers.length} transfer targets`
      : `Ranking ${state.players.length || 0} squad players`;
  }
  if (els.scoutSourceText) {
    els.scoutSourceText.textContent = state.transferPlayers.length
      ? "Clear the transfer list to rank your current squad in this tab again."
      : "Upload a transfer shortlist in the sidebar to rank external targets instead.";
  }

  const rowLimit = hasAccess("pro") ? 50 : 5;
  const rows = sourcePlayers.map((player) => ({
    player,
    score: roleScore(player, targetRole),
    positionBonus: positionFit(player, targetRole[0])
  }))
    .filter((row) => Number(row.player.Age || 99) <= maxAge && row.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, rowLimit);

  if (els.scoutTargetGuide) {
    els.scoutTargetGuide.innerHTML = `
      <span class="key-weight">Green: ${profile.essential.join(", ") || "None"}</span>
      <span class="preferred-weight">Blue: ${profile.preferred.join(", ") || "None"}</span>
    `;
  }

  els.scoutList.innerHTML = rows.length ? rows.map(({ player, score, positionBonus }) => `
    <article class="rank-row">
      <div>
        <strong>${player.Name}</strong>
        <p class="muted">${sourceLabel} - fits ${roleLabel(targetRole)} - ${player.Position || "-"} - Age ${player.Age || "-"} - position ${positionBonus >= 0 ? "+" : ""}${positionBonus}</p>
      </div>
      <div class="score">${score}</div>
    </article>
  `).join("") + (!hasAccess("pro") && sourcePlayers.length > rowLimit ? gateMessage("Unlimited scouting is Pro", "Free mode shows the top 5 role fits. Upgrade to see every matching transfer target and compare upgrades.", "pro") : "") : `<article class="insight"><div><strong>${sourcePlayers.length ? "No matches" : "No players loaded yet"}</strong><p class="muted">${sourcePlayers.length ? "Lower the minimum score or max-age filter." : "Upload a squad, upload a transfer shortlist, or try demo mode to see the ranking."}</p></div></article>`;
  bindGateButtons();
}

function renderTransferCompare() {
  if (!els.transferComparePanel || !els.transferCompareSquadSelect || !els.transferCompareTargetSelect) return;
  if (!hasAccess("pro")) {
    if (els.transferCompareTag) els.transferCompareTag.textContent = "Pro";
    els.transferComparePanel.innerHTML = gateMessage(
      "Transfer upgrade compare is Pro",
      "Upgrade to compare a current player directly against a shortlist target for the selected role.",
      "pro"
    );
    bindGateButtons();
    return;
  }
  const squadOptions = state.players.map((player, index) => `<option value="${index}">${player.Name || `Squad ${index + 1}`}</option>`).join("");
  const targetOptions = state.transferPlayers.map((player, index) => `<option value="${index}">${player.Name || `Target ${index + 1}`}</option>`).join("");
  els.transferCompareSquadSelect.innerHTML = squadOptions || `<option value="">Load squad</option>`;
  els.transferCompareTargetSelect.innerHTML = targetOptions || `<option value="">Load transfer shortlist</option>`;
  if (!state.players.length || !state.transferPlayers.length) {
    if (els.transferCompareTag) els.transferCompareTag.textContent = "Needs both files";
    els.transferComparePanel.innerHTML = `<article class="insight"><div><strong>Upload both lists</strong><p class="muted">Load your squad and a transfer shortlist to compare targets against current players.</p></div></article>`;
    return;
  }
  const squadPlayer = state.players[Number(els.transferCompareSquadSelect.value || 0)] || state.players[0];
  const targetPlayer = state.transferPlayers[Number(els.transferCompareTargetSelect.value || 0)] || state.transferPlayers[0];
  const role = buildRole(state.scoutTarget.position, state.scoutTarget.role, state.scoutTarget.phase, "Default");
  const squadScore = roleScore(squadPlayer, role);
  const targetScore = roleScore(targetPlayer, role);
  const delta = targetScore - squadScore;
  const attrs = [...getRoleProfile(role[1], role[4], role[6]).essential].slice(0, 6);
  if (els.transferCompareTag) els.transferCompareTag.textContent = `${delta >= 0 ? "+" : ""}${delta} role upgrade`;
  els.transferComparePanel.innerHTML = `
    <article class="rank-row">
      <div>
        <strong>${targetPlayer.Name} vs ${squadPlayer.Name}</strong>
        <p class="muted">${roleLabel(role)} - target ${targetScore}/100, squad player ${squadScore}/100</p>
      </div>
      <div class="score">${delta >= 0 ? "+" : ""}${delta}</div>
    </article>
    <article class="insight">
      <div>
        <strong>Attribute swing</strong>
        <p class="muted">${attrs.map((attr) => `${attr}: ${value(targetPlayer, attr) - value(squadPlayer, attr) >= 0 ? "+" : ""}${value(targetPlayer, attr) - value(squadPlayer, attr)}`).join(", ")}</p>
      </div>
    </article>
  `;
}

function renderCustomWeightEditor() {
  if (!els.customWeightEditor) return;
  if (!hasAccess("pro")) {
    els.customWeightTag.textContent = "Pro";
    els.customWeightEditor.innerHTML = gateMessage(
      "Custom weights are a Pro feature",
      "Free users keep the verified FM default weights. Upgrade to tune green and blue attributes for your own scoring model.",
      "pro"
    );
    bindGateButtons();
    return;
  }
  const role = selectedRole();
  const key = roleProfileKey(role[1], role[4], role[6]);
  const currentProfile = getRoleProfile(role[1], role[4], role[6]);
  const defaultProfile = getDefaultRoleProfile(role[1], role[4], role[6]);
  const isCustom = Boolean(state.customProfiles[key]);
  els.customWeightTag.textContent = isCustom ? "Custom active" : "Defaults active";
  els.customWeightEditor.innerHTML = `
    <div class="weight-editor-grid">
      <article>
        <strong>${role[0]} - ${role[1]}</strong>
        <p class="muted">${phaseLabels[role[4]]}. Edit comma-separated attributes. Green scores 3x, blue scores 1.5x.</p>
        <p class="muted">Default green: ${defaultProfile.essential.join(", ") || "None"}</p>
        <p class="muted">Default blue: ${defaultProfile.preferred.join(", ") || "None"}</p>
      </article>
      <label>
        Green key attributes
        <textarea id="customKeyAttrs" rows="5">${currentProfile.essential.join(", ")}</textarea>
      </label>
      <label>
        Blue preferred attributes
        <textarea id="customPreferredAttrs" rows="5">${currentProfile.preferred.join(", ")}</textarea>
      </label>
    </div>
    <div class="weight-actions">
      <button id="saveCustomWeightsBtn" type="button">Save Custom Weights</button>
      <button id="resetCustomWeightsBtn" type="button">Reset To FM Defaults</button>
    </div>
  `;
  document.querySelector("#saveCustomWeightsBtn")?.addEventListener("click", () => {
    const essential = parseAttributeList(document.querySelector("#customKeyAttrs")?.value || "");
    const preferred = parseAttributeList(document.querySelector("#customPreferredAttrs")?.value || "").filter((attr) => !essential.includes(attr));
    state.customProfiles[key] = cleanProfile({ essential, preferred });
    persistCustomProfiles();
    render();
  });
  document.querySelector("#resetCustomWeightsBtn")?.addEventListener("click", () => {
    delete state.customProfiles[key];
    persistCustomProfiles();
    render();
  });
}

function planLabel(plan = currentPlan()) {
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

function creatorCode(name) {
  const slug = normalise(name || "creator").slice(0, 12).toUpperCase() || "CREATOR";
  return `${slug}-CREATOR`;
}

function creatorLandingLink(name) {
  const code = creatorCode(name);
  return `https://your-domain.com/?ref=${encodeURIComponent(code)}`;
}

function selectedCreatorLead() {
  return state.creatorLeads[0] || {
    name: els.creatorNameInput?.value || "Creator",
    contact: els.creatorContactInput?.value || "",
    angle: els.creatorAngleInput?.value || "save-rebuild",
    offer: els.creatorOfferInput?.value || "review-code"
  };
}

function outreachAngleCopy(angle) {
  const copy = {
    "save-rebuild": "showing a real save rebuild before and after the squad analysis",
    "tactic-test": "testing whether the suggested tactic and role scores match what happens in-match",
    "wonderkid-scouting": "using a transfer shortlist export to rank wonderkids by exact role fit",
    "lower-league": "showing how it finds cheap role-fit upgrades for a lower-league squad"
  };
  return copy[angle] || copy["save-rebuild"];
}

function offerCopy(offer, name) {
  if (offer === "affiliate") return `I can give you an affiliate code (${creatorCode(name)}) and recurring commission on any paid users you send over.`;
  if (offer === "sponsored-demo") return "For now I am looking for feedback, but I would also be open to a paid demo once the product is public.";
  return "I can give you a Creator review code so you can test it properly with your own save before deciding whether it is worth covering.";
}

function outreachMessage(lead = selectedCreatorLead()) {
  const name = lead.name || "there";
  return [
    `Hi ${name},`,
    "",
    "I am building Squad Tactic Lab, a Football Manager 26 tool that imports squad/shortlist CSVs and rates players for the exact in-possession and out-of-possession roles in a tactic.",
    "",
    `I thought it could suit your audience for ${outreachAngleCopy(lead.angle)}. It can produce squad depth charts, weakness reports, tactic risk warnings, transfer role-fit comparisons and creator-ready reports.`,
    "",
    offerCopy(lead.offer, lead.name),
    `Creator link/code: ${creatorLandingLink(lead.name)} / ${creatorCode(lead.name)}`,
    "",
    "No pressure to say yes. I am mainly looking for honest FM creator feedback before I put payments live.",
    "",
    "Cheers,"
  ].join("\n");
}

function renderBusinessTools() {
  const plan = currentPlan();
  const trialUsed = Boolean(localStorage.getItem(trialUsedKey));
  const trialActive = state.entitlement?.source === "trial" && isEntitlementActive();
  if (els.billingStatusTag) els.billingStatusTag.textContent = `${planLabel(plan)} mode`;
  if (els.activePlanLabel) els.activePlanLabel.textContent = `${planLabel(plan)} access`;
  if (els.activePlanText) els.activePlanText.textContent = planCopy[plan] || planCopy.free;
  if (els.startTrialBtn) {
    if (trialActive) {
      const hoursLeft = Math.max(0, Math.ceil((new Date(state.entitlement.expiresAt).getTime() - Date.now()) / 3600000));
      els.startTrialBtn.textContent = `Trial active - ${hoursLeft}h left`;
      els.startTrialBtn.disabled = true;
    } else if (trialUsed || plan !== "free") {
      els.startTrialBtn.textContent = "Free Trial Used";
      els.startTrialBtn.disabled = true;
    } else {
      els.startTrialBtn.textContent = "Start 3-Day Free Pro Trial";
      els.startTrialBtn.disabled = false;
    }
  }
  if (els.licenceStatus && state.entitlement?.updatedAt) {
    els.licenceStatus.textContent = trialActive
      ? `Pro trial active until ${new Date(state.entitlement.expiresAt).toLocaleString()}.`
      : `${planLabel(plan)} access active via ${state.entitlement.source || "manual"}.`;
  }
  document.querySelectorAll(".pricing-card").forEach((card) => {
    card.classList.toggle("active-plan", card.dataset.plan === plan || (plan === "owner" && card.dataset.plan === "owner"));
  });
  if (els.proPaymentLinkInput) els.proPaymentLinkInput.value = state.paymentLinks.pro || "";
  if (els.creatorPaymentLinkInput) els.creatorPaymentLinkInput.value = state.paymentLinks.creator || "";
  if (els.lifetimePaymentLinkInput) els.lifetimePaymentLinkInput.value = state.paymentLinks.lifetime || "";
  if (els.outreachStatusTag) els.outreachStatusTag.textContent = `${state.creatorLeads.length} leads`;
  if (els.outreachMessage) els.outreachMessage.value = outreachMessage();
  renderCreatorLeads();
}

function savePaymentLinks() {
  state.paymentLinks = {
    ...state.paymentLinks,
    pro: els.proPaymentLinkInput?.value?.trim() || "",
    creator: els.creatorPaymentLinkInput?.value?.trim() || "",
    lifetime: els.lifetimePaymentLinkInput?.value?.trim() || ""
  };
  persistPaymentLinks();
  if (els.licenceStatus) els.licenceStatus.textContent = "Payment links saved. Checkout buttons now open your Stripe pages.";
  renderBusinessTools();
}

function renderCreatorLeads() {
  if (!els.creatorLeadList) return;
  els.creatorLeadList.innerHTML = state.creatorLeads.length ? state.creatorLeads.map((lead, index) => `
    <article class="rank-row">
      <div>
        <strong>${escapeHtml(lead.name)}</strong>
        <p class="muted">${escapeHtml(lead.contact || "No contact yet")} - ${escapeHtml(lead.angle)} - ${escapeHtml(lead.offer)} - ${escapeHtml(creatorCode(lead.name))}</p>
      </div>
      <div class="button-row compact-actions">
        <button class="select-lead-btn" type="button" data-lead-index="${index}">Use</button>
        <button class="delete-lead-btn" type="button" data-lead-index="${index}">Delete</button>
      </div>
    </article>
  `).join("") : `<article class="insight"><div><strong>No creator leads yet</strong><p class="muted">Add creators manually after checking their public contact details. The app will generate messages and a CSV tracker.</p></div></article>`;
  document.querySelectorAll(".select-lead-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const lead = state.creatorLeads[Number(button.dataset.leadIndex)];
      if (els.creatorNameInput) els.creatorNameInput.value = lead.name || "";
      if (els.creatorContactInput) els.creatorContactInput.value = lead.contact || "";
      if (els.creatorAngleInput) els.creatorAngleInput.value = lead.angle || "save-rebuild";
      if (els.creatorOfferInput) els.creatorOfferInput.value = lead.offer || "review-code";
      if (els.outreachMessage) els.outreachMessage.value = outreachMessage(lead);
    });
  });
  document.querySelectorAll(".delete-lead-btn").forEach((button) => {
    button.addEventListener("click", () => {
      state.creatorLeads.splice(Number(button.dataset.leadIndex), 1);
      persistCreatorLeads();
      renderBusinessTools();
    });
  });
}

function renderTable() {
  els.dataTag.textContent = `${state.players.length} rows`;
  const visibleRows = hasAccess("pro") ? state.players.slice(0, 250) : state.players.slice(0, 80);
  els.playerTable.innerHTML = visibleRows.map((player) => `
    <tr>
      <td>${player.Name || "-"}</td>
      <td>${player.Age || "-"}</td>
      <td>${player.Position || player.Pos || "-"}</td>
      <td>${cluster(player, ["Passing", "Technique", "Vision", "Dribbling"])}</td>
      <td>${cluster(player, ["Decisions", "Composure", "Teamwork", "WorkRate"])}</td>
      <td>${cluster(player, ["Pace", "Acceleration", "Stamina", "Strength"])}</td>
    </tr>
  `).join("");
  if (state.players.length > visibleRows.length) {
    els.playerTable.innerHTML += `
      <tr>
        <td colspan="6">Showing ${visibleRows.length} of ${state.players.length} rows to keep the page fast. Exports still use the full file.</td>
      </tr>
    `;
  }
}

function renderProjects() {
  if (!els.projectSelect || !els.compareProjectSelect) return;
  const options = state.projects
    .slice()
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    .map((project) => `<option value="${project.id}">${project.name} - ${new Date(project.updatedAt).toLocaleDateString()}</option>`)
    .join("");
  const emptyOption = `<option value="">No saved projects</option>`;
  els.projectSelect.innerHTML = options || emptyOption;
  els.compareProjectSelect.innerHTML = options || emptyOption;
}

function listOptions(lists, emptyLabel) {
  return lists
    .slice()
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    .map((list) => {
      const countLabel = list.type === "tactic"
        ? `${list.tacticSlots?.length || 0} slots`
        : `${list.players?.length || 0} players`;
      return `<option value="${list.id}">${list.name} - ${countLabel}</option>`;
    })
    .join("") || `<option value="">${emptyLabel}</option>`;
}

function renderSavedPlayerLists() {
  if (els.savedSquadListSelect) {
    els.savedSquadListSelect.innerHTML = listOptions(state.savedSquadLists, "No saved squad lists");
  }
  if (els.savedTransferListSelect) {
    els.savedTransferListSelect.innerHTML = listOptions(state.savedTransferLists, "No saved transfer lists");
  }
}

function renderSavedTactics() {
  if (els.savedTacticSelect) {
    els.savedTacticSelect.innerHTML = listOptions(state.savedTactics, "No saved tactics");
  }
}

function latestSavedName(items) {
  return items
    .slice()
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0]?.name || "Nothing saved yet";
}

function renderSavesDashboard() {
  if (!els.savesDashboard) return;
  const stats = [
    ["Saved squads", state.savedSquadLists.length, latestSavedName(state.savedSquadLists)],
    ["Saved tactics", state.savedTactics.length, latestSavedName(state.savedTactics)],
    ["Transfer lists", state.savedTransferLists.length, latestSavedName(state.savedTransferLists)],
    ["Projects", state.projects.length, latestSavedName(state.projects)]
  ];
  if (els.savesDashboardTag) {
    const total = state.savedSquadLists.length + state.savedTactics.length + state.savedTransferLists.length + state.projects.length;
    els.savesDashboardTag.textContent = `${total} saved`;
  }
  els.savesDashboard.innerHTML = stats.map(([label, count, latest]) => `
    <article class="save-stat">
      <span>${label}</span>
      <strong>${count}</strong>
      <p class="muted">${latest}</p>
    </article>
  `).join("");
}

function savedListPayload(name, players, type) {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    name: name || (type === "squad" ? "Saved squad" : "Saved transfer list"),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    players: cloneData(players)
  };
}

function savedTacticPayload(name) {
  ensureTacticSlots();
  return {
    id: `tactic-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: "tactic",
    name: name || "Saved tactic",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tacticSlots: cloneData(state.tacticSlots),
    phase: state.phase
  };
}

function savePlayerList(type) {
  const players = type === "squad" ? state.players : state.transferPlayers;
  if (!players.length) {
    if (els.listSaveStatus) els.listSaveStatus.textContent = `No ${type === "squad" ? "squad" : "transfer"} players loaded to save.`;
    return;
  }
  const name = els.listSaveName?.value?.trim() || (type === "squad" ? "Saved squad" : "Saved transfer list");
  const collection = type === "squad" ? state.savedSquadLists : state.savedTransferLists;
  const existing = collection.find((list) => normalise(list.name) === normalise(name));
  if (existing) {
    existing.updatedAt = new Date().toISOString();
    existing.players = cloneData(players);
  } else {
    collection.push(savedListPayload(name, players, type));
  }
  persistSavedPlayerLists();
  renderSavedPlayerLists();
  renderSavesDashboard();
  cloudUpsertSave(type, existing || collection[collection.length - 1]);
  if (els.listSaveStatus) els.listSaveStatus.textContent = `Saved ${players.length} ${type === "squad" ? "squad players" : "transfer targets"} as ${name}.`;
}

function saveTactic() {
  ensureTacticSlots();
  const name = els.tacticSaveName?.value?.trim() || "Saved tactic";
  const existing = state.savedTactics.find((tactic) => normalise(tactic.name) === normalise(name));
  if (existing) {
    existing.updatedAt = new Date().toISOString();
    existing.tacticSlots = cloneData(state.tacticSlots);
    existing.phase = state.phase;
  } else {
    state.savedTactics.push(savedTacticPayload(name));
  }
  persistSavedPlayerLists();
  renderSavedTactics();
  renderSavesDashboard();
  cloudUpsertSave("tactic", existing || state.savedTactics[state.savedTactics.length - 1]);
  if (els.tacticSaveStatus) els.tacticSaveStatus.textContent = `Saved tactic ${name}.`;
}

function selectedSavedList(type) {
  const select = type === "squad" ? els.savedSquadListSelect : els.savedTransferListSelect;
  const collection = type === "squad" ? state.savedSquadLists : state.savedTransferLists;
  return collection.find((list) => list.id === select?.value);
}

function selectedSavedTactic() {
  return state.savedTactics.find((tactic) => tactic.id === els.savedTacticSelect?.value);
}

function loadPlayerList(type) {
  const list = selectedSavedList(type);
  if (!list) return;
  if (type === "squad") {
    state.players = cloneData(list.players);
    if (els.importStatus) els.importStatus.textContent = `Loaded saved squad list ${list.name}.`;
  } else {
    state.transferPlayers = cloneData(list.players);
    if (els.transferStatus) els.transferStatus.textContent = `Loaded saved transfer list ${list.name}.`;
  }
  if (els.listSaveStatus) els.listSaveStatus.textContent = `Loaded ${list.name}.`;
  render();
}

function loadTactic() {
  const tactic = selectedSavedTactic();
  if (!tactic) return;
  state.tacticSlots = cloneData(tactic.tacticSlots || []);
  state.phase = tactic.phase || "ip";
  state.selectedSlot = 0;
  ensureTacticSlots();
  if (els.tacticSaveName) els.tacticSaveName.value = tactic.name;
  if (els.tacticSaveStatus) els.tacticSaveStatus.textContent = `Loaded tactic ${tactic.name}.`;
  render();
}

function deletePlayerList(type) {
  const list = selectedSavedList(type);
  if (!list) return;
  if (type === "squad") {
    state.savedSquadLists = state.savedSquadLists.filter((saved) => saved.id !== list.id);
  } else {
    state.savedTransferLists = state.savedTransferLists.filter((saved) => saved.id !== list.id);
  }
  persistSavedPlayerLists();
  renderSavedPlayerLists();
  renderSavesDashboard();
  cloudDeleteSave(type, list.id);
  if (els.listSaveStatus) els.listSaveStatus.textContent = `Deleted ${list.name}.`;
}

function deleteTactic() {
  const tactic = selectedSavedTactic();
  if (!tactic) return;
  cloudDeleteSave("tactic", tactic.id);
  state.savedTactics = state.savedTactics.filter((saved) => saved.id !== tactic.id);
  persistSavedPlayerLists();
  renderSavedTactics();
  renderSavesDashboard();
  if (els.tacticSaveStatus) els.tacticSaveStatus.textContent = `Deleted tactic ${tactic.name}.`;
}

function renderReportSummary() {
  if (!els.reportSummary) return;
  const xi = bestXi();
  const score = state.players.length ? averageTacticScore() : 0;
  const best = xi.filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score)[0];
  const weak = xi.filter((entry) => entry.score > 0).sort((a, b) => a.score - b.score)[0];
  const summary = [
    ["Current fit", state.players.length ? `${score}/100` : "Load squad"],
    ["Active phase", phaseLabels[state.phase]],
    ["Saved projects", String(state.projects.length)],
    ["Saved tactics", String(state.savedTactics.length)],
    ["Best fit", best ? `${best.player.Name} as ${best.role[0]} ${best.role[1]} (${best.score})` : "No squad loaded"],
    ["Upgrade need", weak ? `${weak.role[0]} ${weak.role[1]} is ${weak.score}/100` : "No squad loaded"],
    ["Access", `${planLabel(currentPlan())} mode`]
  ];
  els.reportSummary.innerHTML = summary.map(([label, value]) => `
    <article class="report-card">
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `).join("");
}

function requireAccess(requiredPlan, featureName) {
  if (hasAccess(requiredPlan)) return true;
  if (els.licenceStatus) els.licenceStatus.textContent = `${featureName} needs ${planLabel(requiredPlan)} access. Open Pricing to upgrade or enter your access code.`;
  document.querySelector('.tab[data-view="business"]')?.click();
  return false;
}

function cluster(player, attrs) {
  return Math.round(average(attrs.map((attr) => value(player, attr))));
}

function detectDelimiter(text) {
  const firstLine = String(text || "").split(/\r?\n/).find((line) => line.trim()) || "";
  const candidates = [",", "\t", ";"];
  return candidates
    .map((delimiter) => ({ delimiter, count: firstLine.split(delimiter).length }))
    .sort((a, b) => b.count - a.count)[0]?.delimiter || ",";
}

function canonicalHeader(header) {
  const cleaned = String(header || "").replace(/^\uFEFF/, "").trim();
  const key = normalise(cleaned);
  const aliases = {
    player: "Name",
    name: "Name",
    playername: "Name",
    age: "Age",
    position: "Position",
    positions: "Position",
    pos: "Position",
    inf: "Position",
    club: "Club",
    nat: "Nationality",
    nationality: "Nationality",
    teamwork: "Teamwork",
    teamwk: "Teamwork",
    workrate: "WorkRate",
    workr: "WorkRate",
    offtheball: "OffTheBall",
    offball: "OffTheBall",
    firsttouch: "FirstTouch",
    longshots: "LongShots",
    jumpingreach: "JumpingReach",
    naturalfitness: "NaturalFitness",
    aerialreach: "AerialReach",
    commandofarea: "CommandOfArea",
    oneonones: "OneOnOnes",
    rushingout: "RushingOut",
    freekicktaking: "FreeKickTaking",
    penaltytaking: "PenaltyTaking",
    longthrows: "LongThrows"
  };
  return aliases[key] || cleaned.replace(/\s+/g, " ");
}

function normaliseImportedPlayer(player) {
  const mapped = {};
  Object.entries(player).forEach(([header, raw]) => {
    const canonical = canonicalHeader(header);
    mapped[canonical] = raw;
  });
  if (!mapped.Name && mapped.Player) mapped.Name = mapped.Player;
  if (!mapped.Position && mapped.Pos) mapped.Position = mapped.Pos;
  if (!mapped.Position && mapped.Inf) mapped.Position = mapped.Inf;
  mapped.Name = String(mapped.Name || "Unnamed player").trim();
  return mapped;
}

function parseCsv(text) {
  const delimiter = detectDelimiter(text);
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (cell || row.length) {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
      }
      if (char === "\r" && next === "\n") index += 1;
    } else {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }

  const [headers, ...dataRows] = rows;
  if (!headers?.length) return [];
  return dataRows.filter((dataRow) => dataRow.some(Boolean)).map((dataRow) => {
    const player = {};
    headers.forEach((header, index) => {
      const raw = dataRow[index] || "";
      const number = Number(raw);
      player[header] = raw !== "" && Number.isFinite(number) ? number : raw;
    });
    return normaliseImportedPlayer(player);
  }).filter((player) => player.Name && player.Name !== "Unnamed player");
}

function exportAnalysis() {
  if (!requireAccess("pro", "Full analysis export")) return;
  const rows = [
    ["Slot", "Phase", "Position", "Role", "Player", "Player Position", "Score", "Phase X", "Phase Y", "IP Position", "IP X", "IP Y", "OOP Position", "OOP X", "OOP Y"],
    ...bestXi().map(({ role, player, score }) => {
      const slot = state.tacticSlots[role[5]];
      return [role[5] + 1, phaseLabels[role[4]], role[0], role[1], player.Name, player.Position || "-", score, role[2], role[3], slot.ipPosition, slot.ipX, slot.ipY, slot.oopPosition, slot.oopX, slot.oopY];
    })
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "fm26-squad-analysis.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function exportDepthChart() {
  if (!requireAccess("pro", "Depth chart export")) return;
  const rows = [
    ["Slot", "Phase", "Position", "Role", "Rank", "Player", "Player Position", "Age", "Score", "Phase X", "Phase Y"],
    ...depthChart(state.players.length || 0).flatMap(({ role, index, players }) =>
      players.map(({ player, score }, playerIndex) => [
        index + 1,
        phaseLabels[role[4]],
        role[0],
        role[1],
        playerIndex + 1,
        player.Name || "",
        player.Position || player.Pos || "",
        player.Age || "",
        score,
        role[2],
        role[3]
      ])
    )
  ];
  downloadCsv("fm26-tactic-depth-chart.csv", rows);
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadText(filename, text, type = "text/plain") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function saveProject() {
  if (!requireAccess("pro", "Saved projects")) return;
  const name = els.projectName?.value?.trim() || "Untitled tactic project";
  const existing = state.projects.find((project) => normalise(project.name) === normalise(name));
  if (existing) {
    existing.updatedAt = new Date().toISOString();
    existing.players = cloneData(state.players);
    existing.transferPlayers = cloneData(state.transferPlayers);
    existing.tacticSlots = cloneData(state.tacticSlots);
    existing.phase = state.phase;
  } else {
    state.projects.push(projectPayload(name));
  }
  persistProjects();
  cloudUpsertSave("project", existing || state.projects[state.projects.length - 1]);
  render();
}

function selectedProject(select = els.projectSelect) {
  return state.projects.find((project) => project.id === select?.value);
}

function loadProject() {
  const project = selectedProject();
  if (!project) return;
  state.players = cloneData(project.players || []);
  state.transferPlayers = cloneData(project.transferPlayers || []);
  if (project.savedSquadLists) state.savedSquadLists = cloneData(project.savedSquadLists);
  if (project.savedTransferLists) state.savedTransferLists = cloneData(project.savedTransferLists);
  if (project.savedTactics) state.savedTactics = cloneData(project.savedTactics);
  if (project.entitlement) state.entitlement = cloneData(project.entitlement);
  if (project.creatorLeads) state.creatorLeads = cloneData(project.creatorLeads);
  if (project.paymentLinks) state.paymentLinks = { ...defaultPaymentLinks, ...cloneData(project.paymentLinks) };
  state.tacticSlots = cloneData(project.tacticSlots || []);
  state.phase = project.phase || "ip";
  state.selectedSlot = 0;
  if (els.projectName) els.projectName.value = project.name;
  persistSavedPlayerLists();
  persistEntitlement();
  persistCreatorLeads();
  persistPaymentLinks();
  render();
}

function deleteProject() {
  const project = selectedProject();
  if (!project) return;
  cloudDeleteSave("project", project.id);
  state.projects = state.projects.filter((savedProject) => savedProject.id !== project.id);
  persistProjects();
  render();
}

function compareProject() {
  const project = selectedProject(els.compareProjectSelect);
  if (!project || !els.comparisonPanel) return;
  const current = currentProjectSnapshot();
  const currentIp = scoreProject(current, "ip");
  const currentOop = scoreProject(current, "oop");
  const savedIp = scoreProject(project, "ip");
  const savedOop = scoreProject(project, "oop");
  const rows = [
    ["In Possession", currentIp, savedIp],
    ["Out of Possession", currentOop, savedOop]
  ];
  els.compareTag.textContent = `${project.name}`;
  els.comparisonPanel.innerHTML = rows.map(([phase, currentScore, savedScore]) => {
    const delta = currentScore - savedScore;
    return `
      <article class="rank-row">
        <div>
          <strong>${phase}</strong>
          <p class="muted">Current ${currentScore}/100 vs saved ${savedScore}/100</p>
        </div>
        <div class="score">${delta >= 0 ? "+" : ""}${delta}</div>
      </article>
    `;
  }).join("");
}

function applyRecommendedTactic() {
  if (!requireAccess("pro", "Tactic recommendation")) return;
  if (!state.players.length) {
    if (els.recommendTag) els.recommendTag.textContent = "Load a squad first";
    return;
  }
  const [best] = tacticRecommendations();
  if (!best) return;
  state.tacticSlots = best.template.slots.map((slot) => normaliseSlot({ ...slot }));
  state.selectedSlot = 0;
  state.phase = "ip";
  render();
  document.querySelector(".tab[data-view='overview']")?.click();
}

function downloadSquadViewTemplate() {
  downloadCsv("fm26-squad-view-column-order.csv", [
    fmAttributeColumns,
    fmAttributeColumns.map((column) => column === "Name" ? "Example Player" : column === "Age" ? "24" : column === "Position" ? "MC, DM" : column === "Passing" ? "14" : column === "Work Rate" ? "15" : column === "Pace" ? "13" : "")
  ]);
  downloadCsv("fm26-squad-upload-template.csv", [
    fmAttributeColumns
  ]);
}

function downloadShortlistViewTemplate() {
  downloadCsv("fm26-scouting-shortlist-column-order.csv", [
    shortlistColumns,
    shortlistColumns.map((column) => column === "Name" ? "Transfer Target" : column === "Age" ? "21" : column === "Position" ? "AMR, ST" : column === "Scout Recommendation" ? "A-" : column === "Asking Price" ? "12M" : "")
  ]);
  downloadCsv("fm26-scouting-upload-template.csv", [
    shortlistColumns
  ]);
}

function downloadTacticCaptureSheet() {
  downloadCsv("fm26-tactic-capture-sheet.csv", [
    tacticCaptureColumns,
    ...state.tacticSlots.map((slot, index) => [
      index + 1,
      slot.ipX,
      slot.ipY,
      slot.ipPosition,
      slot.ipRole,
      slot.oopX,
      slot.oopY,
      slot.oopPosition,
      slot.oopRole,
      "",
      ""
    ])
  ]);
}

function downloadSetupPack() {
  downloadSquadViewTemplate();
  downloadShortlistViewTemplate();
  downloadTacticCaptureSheet();
}

function exportTacticBrief() {
  if (!requireAccess("pro", "Tactic brief export")) return;
  const selectedXi = bestXi();
  const chart = depthChart(5);
  const lines = [
    "FM26 Squad Tactic Lab - Tactic Brief",
    "",
    `Tactic slots: ${getActiveRoles().length}`,
    `Squad tactic fit: ${state.players.length ? `${averageTacticScore()}/100` : "No squad loaded"}`,
    "",
    "Best XI for your selected roles:",
    ...selectedXi.map(({ role, player, score }) => `${role[5] + 1}. ${roleLabel(role)}: ${player.Name} (${player.Position || "-"}) - ${score} [x${role[2]}, y${role[3]}]`),
    "",
    "Depth chart:",
    ...chart.flatMap(({ role, players }) => [
      `${role[5] + 1}. ${roleLabel(role)}`,
      ...players.map(({ player, score }, index) => `  ${index + 1}. ${player.Name} (${player.Position || "-"}) - ${score}`)
    ]),
    "",
    "How to recreate in FM:",
    "1. Recreate the in-possession positions from the Best XI list, then switch phase in this app and recreate the out-of-possession positions.",
    "2. In this app, switch Depth phase between In Possession and Out of Possession and repeat the export if you want both phase depth lists.",
    "3. Add the in-possession and out-of-possession positions and roles from the tactic cards.",
    "4. Put the highest scoring players into those roles and check the Depth Chart tab for backups.",
    "",
    "Note: This is not a generated FM .fmf tactic file. It is a safe brief until valid FM tactic-file generation is supported."
  ];
  downloadText("fm26-tactic-brief.txt", lines.join("\n"));
}

function creatorReportText() {
  const selectedXi = bestXi();
  const weakRoles = selectedXi.filter((entry) => entry.score > 0).sort((a, b) => a.score - b.score).slice(0, 5);
  const strongRoles = selectedXi.filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 5);
  const [bestTemplate] = state.players.length ? tacticRecommendations() : [];
  const [bestLibrary] = state.players.length ? tacticLibraryRecommendations() : [];
  const risks = currentTacticRiskWarnings();
  return [
    "Squad Tactic Lab - Creator Report",
    "",
    `Project: ${els.projectName?.value || "Untitled"}`,
    `Active phase: ${phaseLabels[state.phase]}`,
    `Squad fit: ${state.players.length ? `${averageTacticScore()}/100` : "No squad loaded"}`,
    `Players loaded: ${state.players.length}`,
    `Transfer targets loaded: ${state.transferPlayers.length}`,
    bestTemplate ? `Recommended tactic: ${bestTemplate.template.name} (${bestTemplate.total}/100)` : "Recommended tactic: load squad",
    bestLibrary ? `Best tactic link: ${bestLibrary.name} (${bestLibrary.matchScore}/100) - ${bestLibrary.url}` : "Best tactic link: load squad",
    "",
    "Best role fits:",
    ...strongRoles.map(({ role, player, score }, index) => `${index + 1}. ${player.Name} - ${roleLabel(role)} - ${score}/100`),
    "",
    "Needs attention:",
    ...weakRoles.map(({ role, player, score }, index) => `${index + 1}. ${roleLabel(role, false)} - currently ${player.Name} at ${score}/100`),
    "",
    "Risk warnings:",
    ...(risks.length ? risks.map(([title, body], index) => `${index + 1}. ${title}: ${body}`) : ["No major risks flagged."]),
    "",
    "Business note:",
    "This report is generated locally. Billing, accounts and official endorsement are not active."
  ].join("\n");
}

function downloadCreatorReport() {
  if (!requireAccess("creator", "Creator report")) return;
  downloadText("squad-tactic-creator-report.txt", creatorReportText());
}

function downloadShareCard() {
  if (!requireAccess("creator", "Share card")) return;
  const score = state.players.length ? averageTacticScore() : 0;
  const best = bestXi().filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score)[0];
  const [bestTemplate] = state.players.length ? tacticRecommendations() : [];
  const lines = [
    "SQUAD TACTIC LAB",
    `Fit: ${score}/100`,
    `Phase: ${phaseLabels[state.phase]}`,
    bestTemplate ? `Recommended: ${bestTemplate.template.name} (${bestTemplate.total})` : "Recommended: Load squad",
    best ? `Best fit: ${best.player.Name} - ${best.role[0]} ${best.role[1]} (${best.score})` : "Best fit: Load squad",
    "Built from exported squad attributes."
  ];
  downloadText("squad-tactic-share-card.txt", lines.join("\n"));
}

function downloadProjectJson() {
  if (!requireAccess("pro", "Project JSON export")) return;
  const payload = projectPayload(els.projectName?.value?.trim() || "Exported tactic project");
  downloadText("squad-tactic-project.json", JSON.stringify(payload, null, 2), "application/json");
}

function startCheckout(plan) {
  const url = state.paymentLinks?.[plan];
  if (url) {
    window.open(url, "_blank", "noopener");
    return;
  }
  if (els.licenceStatus) els.licenceStatus.textContent = `Checkout is not available for ${planLabel(plan)} yet.`;
}

function addCreatorLead() {
  if (!requireAccess("creator", "Creator tools")) return;
  const name = els.creatorNameInput?.value?.trim();
  if (!name) {
    if (els.licenceStatus) els.licenceStatus.textContent = "Add a creator/channel name first.";
    return;
  }
  const contact = els.creatorContactInput?.value?.trim() || "";
  const existing = state.creatorLeads.find((lead) => normalise(lead.name) === normalise(name));
  const payload = {
    id: existing?.id || `creator-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    contact,
    angle: els.creatorAngleInput?.value || "save-rebuild",
    offer: els.creatorOfferInput?.value || "review-code",
    code: creatorCode(name),
    landingLink: creatorLandingLink(name),
    status: existing?.status || "draft",
    updatedAt: new Date().toISOString()
  };
  if (existing) Object.assign(existing, payload);
  else state.creatorLeads.unshift(payload);
  persistCreatorLeads();
  renderBusinessTools();
}

function downloadOutreachCsv() {
  if (!requireAccess("creator", "Outreach CSV")) return;
  const rows = [
    ["Creator", "Contact", "Angle", "Offer", "Code", "Landing Link", "Status", "Updated"],
    ...state.creatorLeads.map((lead) => [lead.name, lead.contact, lead.angle, lead.offer, lead.code || creatorCode(lead.name), lead.landingLink || creatorLandingLink(lead.name), lead.status || "draft", lead.updatedAt || ""])
  ];
  downloadCsv("fm26-creator-outreach-tracker.csv", rows);
}

function downloadCreatorPack() {
  if (!requireAccess("creator", "Creator pack")) return;
  const lead = selectedCreatorLead();
  const lines = [
    "Squad Tactic Lab - Creator Pack",
    "",
    "Product pitch:",
    "A Football Manager 26 squad and transfer analysis tool that imports exported CSVs, scores players for exact tactic roles, builds depth charts and highlights squad weaknesses.",
    "",
    "Best video angles:",
    "- Upload a save squad and reveal the weakest roles.",
    "- Apply the recommended tactic and compare it against the creator's current tactic.",
    "- Upload a transfer shortlist and find the best value player for one problem role.",
    "- Use the creator report as the video outro summary.",
    "",
    "Offer:",
    offerCopy(lead.offer, lead.name),
    "",
    `Creator code: ${creatorCode(lead.name)}`,
    `Creator link: ${creatorLandingLink(lead.name)}`,
    "",
    "Important brand wording:",
    "Say compatible with Football Manager 26 exports. Do not call it official or endorsed by Sports Interactive, SEGA or Football Manager."
  ];
  downloadText("fm26-creator-pack.txt", lines.join("\n"));
}

async function copyOutreachMessage() {
  if (!requireAccess("creator", "Outreach message")) return;
  const message = els.outreachMessage?.value || outreachMessage();
  try {
    await navigator.clipboard.writeText(message);
    if (els.licenceStatus) els.licenceStatus.textContent = "Outreach message copied.";
  } catch {
    if (els.licenceStatus) els.licenceStatus.textContent = "Could not copy automatically. Select the message and copy it manually.";
  }
}

function openEmailDraft() {
  if (!requireAccess("creator", "Email draft")) return;
  const lead = selectedCreatorLead();
  const subject = encodeURIComponent("FM26 squad tactic tool for your save");
  const body = encodeURIComponent(els.outreachMessage?.value || outreachMessage(lead));
  const contact = String(lead.contact || "").includes("@") ? lead.contact : "";
  window.location.href = `mailto:${encodeURIComponent(contact)}?subject=${subject}&body=${body}`;
}

function openView(viewId) {
  const tab = document.querySelector(`.tab[data-view="${viewId}"]`);
  if (tab) tab.click();
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab, .view").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`#${tab.dataset.view}`).classList.add("active");
    state.activeView = tab.dataset.view;
    render();
  });
});

els.sampleBtn.addEventListener("click", () => {
  state.players = completeDemoPlayers(samplePlayers);
  if (els.importStatus) els.importStatus.textContent = `Loaded ${state.players.length} sample players.`;
  render();
});

els.demoModeBtn?.addEventListener("click", loadDemoMode);
els.quickDemoBtn?.addEventListener("click", loadDemoMode);
els.quickUploadSquadBtn?.addEventListener("click", () => els.csvFile?.click());
els.quickSetupBtn?.addEventListener("click", () => {
  downloadSetupPack();
  openView("setup");
});
els.quickTacticBtn?.addEventListener("click", () => {
  openView("overview");
  document.querySelector(".style-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
els.downloadSetupPackSidebarBtn?.addEventListener("click", downloadSetupPack);
els.goSetupBtn?.addEventListener("click", () => openView("setup"));
els.applyTemplateBtn?.addEventListener("click", () => applyTemplate());
els.copyShareLinkBtn?.addEventListener("click", copyShareLink);
els.downloadReportSummaryBtn?.addEventListener("click", downloadReportSummary);

function importStatusText(players, fileName, label) {
  const missingPositions = players.filter((player) => !player.Position).length;
  return `Loaded ${players.length} ${label} from ${fileName}${missingPositions ? ` (${missingPositions} without a Position column)` : ""}.`;
}

els.csvFile.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  try {
    const importedPlayers = parseCsv(await file.text());
    if (!importedPlayers.length) {
      if (els.importStatus) els.importStatus.textContent = "No players found. Export the visible FM table as CSV, TSV or TXT, then try again.";
      event.target.value = "";
      return;
    }
    state.players = importedPlayers;
    if (els.importStatus) els.importStatus.textContent = importStatusText(state.players, file.name, "squad players");
    render();
  } catch (error) {
    if (els.importStatus) els.importStatus.textContent = `Import failed: ${error.message || "check the CSV format"}.`;
  } finally {
    event.target.value = "";
  }
});

els.transferFile?.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  try {
    const importedPlayers = parseCsv(await file.text());
    if (!importedPlayers.length) {
      if (els.transferStatus) els.transferStatus.textContent = "No transfer targets found. Export Player Search or Shortlist as CSV, TSV or TXT, then try again.";
      event.target.value = "";
      return;
    }
    state.transferPlayers = importedPlayers;
    if (els.transferStatus) els.transferStatus.textContent = importStatusText(state.transferPlayers, file.name, "transfer targets");
    render();
    document.querySelector(".tab[data-view='scouting']")?.click();
  } catch (error) {
    if (els.transferStatus) els.transferStatus.textContent = `Transfer import failed: ${error.message || "check the CSV format"}.`;
  } finally {
    event.target.value = "";
  }
});

els.clearTransferBtn?.addEventListener("click", () => {
  state.transferPlayers = [];
  if (els.transferStatus) els.transferStatus.textContent = "No transfer shortlist loaded.";
  renderScouting();
});

els.addSlotBtn.addEventListener("click", () => {
  state.tacticSlots.push({
    ipPosition: "MC",
    oopPosition: "MC",
    ipRole: "Central Midfielder",
    ipDuty: "Default",
    oopRole: "Midfielder",
    oopDuty: "Default",
    ipX: 50,
    ipY: 48,
    oopX: 50,
    oopY: 48
  });
  state.selectedSlot = state.tacticSlots.length - 1;
  render();
});

els.phaseSelect?.addEventListener("change", () => {
  state.phase = els.phaseSelect.value;
  render();
});

els.resetBoardBtn.addEventListener("click", () => {
  state.tacticSlots = defaultTacticSlots.map((slot) => ({ ...slot }));
  state.selectedSlot = 0;
  render();
});

els.roleSelect.addEventListener("change", () => {
  state.selectedSlot = Number(els.roleSelect.value || 0);
  renderRoleRanking();
  renderPitch(bestXi());
  renderTacticBuilder();
  renderSelectedSlotDepth();
  renderCalculationGuide();
  renderCustomWeightEditor();
});
els.maxAge.addEventListener("input", renderScouting);
els.minScore.addEventListener("input", renderScouting);
els.scoutPhase?.addEventListener("change", () => {
  state.scoutTarget.phase = els.scoutPhase.value;
  const positions = Object.keys(state.scoutTarget.phase === "oop" ? oopRoleOptionsByPosition : ipRoleOptionsByPosition);
  state.scoutTarget.position = positions.includes(state.scoutTarget.position) ? state.scoutTarget.position : positions[0];
  state.scoutTarget.role = phaseRoleOptions(state.scoutTarget.position, state.scoutTarget.phase)[0];
  state.scoutTarget.duty = "Default";
  render();
});
els.scoutPosition?.addEventListener("change", () => {
  state.scoutTarget.position = els.scoutPosition.value;
  state.scoutTarget.role = phaseRoleOptions(state.scoutTarget.position, state.scoutTarget.phase)[0];
  state.scoutTarget.duty = "Default";
  render();
});
els.scoutRole?.addEventListener("change", () => {
  state.scoutTarget.role = els.scoutRole.value;
  state.scoutTarget.duty = "Default";
  render();
});
els.transferCompareSquadSelect?.addEventListener("change", renderTransferCompare);
els.transferCompareTargetSelect?.addEventListener("change", renderTransferCompare);
els.saveSquadListBtn?.addEventListener("click", () => savePlayerList("squad"));
els.saveTransferListBtn?.addEventListener("click", () => savePlayerList("transfer"));
els.loadSquadListBtn?.addEventListener("click", () => loadPlayerList("squad"));
els.loadTransferListBtn?.addEventListener("click", () => loadPlayerList("transfer"));
els.deleteSquadListBtn?.addEventListener("click", () => deletePlayerList("squad"));
els.deleteTransferListBtn?.addEventListener("click", () => deletePlayerList("transfer"));
els.saveTacticBtn?.addEventListener("click", saveTactic);
els.loadTacticBtn?.addEventListener("click", loadTactic);
els.deleteTacticBtn?.addEventListener("click", deleteTactic);
els.downloadBtn.addEventListener("click", exportAnalysis);
els.downloadDepthBtn.addEventListener("click", exportDepthChart);
els.downloadSquadViewBtn.addEventListener("click", downloadSquadViewTemplate);
els.downloadSetupPackBtn?.addEventListener("click", downloadSetupPack);
els.setupSquadViewBtn.addEventListener("click", downloadSquadViewTemplate);
els.downloadShortlistViewBtn.addEventListener("click", downloadShortlistViewTemplate);
els.downloadTacticCaptureBtn.addEventListener("click", downloadTacticCaptureSheet);
els.downloadTacticBriefBtn.addEventListener("click", exportTacticBrief);
els.saveProjectBtn?.addEventListener("click", saveProject);
els.loadProjectBtn?.addEventListener("click", loadProject);
els.deleteProjectBtn?.addEventListener("click", deleteProject);
els.compareProjectBtn?.addEventListener("click", compareProject);
els.applyRecommendedTacticBtn?.addEventListener("click", applyRecommendedTactic);
els.downloadCreatorReportBtn?.addEventListener("click", downloadCreatorReport);
els.downloadShareCardBtn?.addEventListener("click", downloadShareCard);
els.downloadProjectJsonBtn?.addEventListener("click", downloadProjectJson);
els.applyLicenceBtn?.addEventListener("click", applyLicenceCode);
els.resetLicenceBtn?.addEventListener("click", resetLicence);
els.ownerUnlockBtn?.addEventListener("click", () => applyEntitlement("owner", "owner-button", hiddenOwnerCode));
els.startTrialBtn?.addEventListener("click", startTrial);
els.signUpBtn?.addEventListener("click", handleSignUp);
els.signInBtn?.addEventListener("click", handleSignIn);
els.signOutBtn?.addEventListener("click", handleSignOut);
els.syncLocalSavesBtn?.addEventListener("click", syncLocalSavesToCloud);
els.savePaymentLinksBtn?.addEventListener("click", savePaymentLinks);
document.querySelectorAll(".checkout-btn").forEach((button) => {
  button.addEventListener("click", () => startCheckout(button.dataset.plan));
});
els.addCreatorLeadBtn?.addEventListener("click", addCreatorLead);
els.downloadOutreachCsvBtn?.addEventListener("click", downloadOutreachCsv);
els.downloadCreatorPackBtn?.addEventListener("click", downloadCreatorPack);
els.copyOutreachBtn?.addEventListener("click", copyOutreachMessage);
els.openEmailDraftBtn?.addEventListener("click", openEmailDraft);
["input", "change"].forEach((eventName) => {
  [els.creatorNameInput, els.creatorContactInput, els.creatorAngleInput, els.creatorOfferInput].forEach((input) => {
    input?.addEventListener(eventName, () => {
      if (els.outreachMessage) els.outreachMessage.value = outreachMessage();
    });
  });
});

loadStoredProjects();
loadCustomProfiles();
loadSavedPlayerLists();
loadEntitlement();
loadCreatorLeads();
loadPaymentLinks();
loadSharedReport();
applyHiddenOwnerAccess();
renderAccountPanel();
refreshSession();
render();
