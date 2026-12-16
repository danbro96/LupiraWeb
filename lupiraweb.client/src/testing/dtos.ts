import type {
  Engagement,
  MyInfo,
  Project,
  Skill,
  SkillUsageDto,
  TitleEpochDto,
  WorkItemDto,
  WorkMediaDto,
} from "@/src/api/models";

export const workMedia = (over: Partial<WorkMediaDto> = {}): WorkMediaDto => ({
  url: "https://s3.test/x.jpg",
  mimeType: "image/jpeg",
  altText: "X",
  caption: null,
  width: null,
  height: null,
  role: "Hero",
  ...over,
});

export const titleEpoch = (over: Partial<TitleEpochDto> = {}): TitleEpochDto => ({
  titleId: "t",
  text: "T",
  from: "2020-01-01",
  to: null,
  ...over,
});

export const myInfo = (over: Partial<MyInfo> = {}): MyInfo => ({
  id: "me",
  fullName: "Daniel Broström",
  email: null,
  phone: null,
  tagline: null,
  bio: null,
  location: null,
  githubUrl: null,
  linkedInUrl: null,
  websiteUrl: null,
  languages: [],
  ...over,
});

export const engagement = (over: Partial<Engagement> = {}): Engagement => ({
  id: "e",
  kind: "Employment",
  institution: "Org",
  title: null,
  titles: [],
  start: "2020-01-01",
  end: null,
  summary: null,
  location: null,
  skills: [],
  projects: [],
  ...over,
});

export const project = (over: Partial<Project> = {}): Project => ({
  id: "p",
  kind: "Professional",
  title: "P",
  slug: "p",
  description: null,
  narrative: null,
  url: null,
  start: null,
  end: null,
  status: "Shipped",
  engagementId: null,
  engagementInstitution: null,
  skills: [],
  ...over,
});

export const skill = (over: Partial<Skill> = {}): Skill => ({
  id: "s",
  name: "S",
  slug: "s",
  category: "Language",
  parentSkillId: null,
  maturity: "Working",
  prominence: "Standard",
  ...over,
});

export const skillUsage = (over: Partial<SkillUsageDto> = {}): SkillUsageDto => ({
  hours: null,
  hoursComplete: false,
  coreProjects: 0,
  firstUsed: null,
  lastUsed: null,
  current: false,
  ...over,
});

export const workItem = (over: Partial<WorkItemDto> = {}): WorkItemDto => ({
  slug: "w",
  title: "W",
  description: null,
  kind: "Professional",
  status: "Shipped",
  start: null,
  end: null,
  organizationName: null,
  prominence: "Standard",
  skills: [],
  thumbnail: null,
  clip: null,
  ...over,
});
