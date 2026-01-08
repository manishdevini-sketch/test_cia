export enum Status {
  NotStarted = 'Not Started',
  InProgress = 'In Progress',
  UnderReview = 'Under Review',
  SentForApproval = 'Sent for Approval',
  Completed = 'Completed',
  Descoped = 'Descoped',
  Empty = '',
}

export enum Priority {
  Yes = 'Yes',
  No = 'No',
  Empty = '',
}

export enum Content {
  Audio = 'Audio',
  Video = 'Video',
  Presentation = 'Presentation',
  Article = 'Article',
  Announcement = 'Announcement',
  FAQsJobAid = 'FAQs / Job Aid',
  Newsletter = 'Newsletter',
  OneOnOneMeeting = '1:1 Meeting',
  SmallGroupMeeting = 'Small Group Meeting',
  Townhall = 'Townhall',
  Other = 'Other',
}

export enum Channel {
  Email = 'Email',
  SiteUploadPosting = 'Site Upload / Posting',
  InPersonEvent = 'In-person Event',
  VirtualEvent = 'Virtual Event',
  Empty = '',
}
