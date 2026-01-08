CREATE TABLE [dbo].[ChatConversationLog] (
    [ConversationUId]        UNIQUEIDENTIFIER CONSTRAINT [DF_ChatConversationLog_ConversationUId] DEFAULT (newid()) NOT NULL,
    [ConversationId]         INT              IDENTITY (1, 1) NOT NULL,
    [ConversationSessionUId] UNIQUEIDENTIFIER NOT NULL,
    [ConversationName]       NVARCHAR (500)   NOT NULL,
    [QuestionUId]            UNIQUEIDENTIFIER NOT NULL,
    [Question]               NVARCHAR (MAX)   NOT NULL,
    [RephrasedQuestion]      NVARCHAR (MAX)   NULL,
    [Answer]                 NVARCHAR (MAX)   NULL,
    [ResponseTime]           NVARCHAR (MAX)   NULL,
    [Feedback]               NVARCHAR (1500)  NULL,
    [FeedbackDescription]    NVARCHAR (1500)  NULL,
    [FeedbackCategories]     NVARCHAR (100)   NULL,
    [ClientUId]              UNIQUEIDENTIFIER NOT NULL,
    [QueryCategory]          NVARCHAR (100)   NOT NULL,
    [ResponseType]           NVARCHAR (100)   NOT NULL,
    [UserId]                 NVARCHAR (100)   NOT NULL,
    [RowStatusUId]           UNIQUEIDENTIFIER CONSTRAINT [DF__ChatConve__RowSt__4B8221F7] DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedByApp]           NVARCHAR (100)   CONSTRAINT [DF__ChatConve__Creat__4C764630] DEFAULT ('RNCorbis') NOT NULL,
    [CreatedBy]              NVARCHAR (100)   NOT NULL,
    [CreatedOn]              DATETIME         CONSTRAINT [DF__ChatConve__Creat__4D6A6A69] DEFAULT (getutcdate()) NOT NULL,
    [ModifiedByApp]          NVARCHAR (100)   CONSTRAINT [DF__ChatConve__Modif__4E5E8EA2] DEFAULT ('RNCorbis') NOT NULL,
    [ModifiedBy]             NVARCHAR (100)   NOT NULL,
    [ModifiedOn]             DATETIME         CONSTRAINT [DF__ChatConve__Modif__4F52B2DB] DEFAULT (getutcdate()) NOT NULL,
    [Response]               NVARCHAR (MAX)   NULL,
    CONSTRAINT [PK__ChatConv__182722E71C65A61A] PRIMARY KEY CLUSTERED ([ConversationUId] ASC)
);
GO

