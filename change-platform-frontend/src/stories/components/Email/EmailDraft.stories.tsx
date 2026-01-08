import React from 'react';

// components
import EmailDraft, { IEmailDraftProps } from 'src/stories/components/Email/EmailDraft';

export default {
  title: 'Display/EmailDraft',
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  component: EmailDraft,
  argTypes: {
    email: { control: 'object' },
  },
  tags: ['autodocs'],
};

const Template = (args: IEmailDraftProps) => <EmailDraft {...args} />;

export const Default = {
  args: {
    email: `I'd like you to review the linked conversation ’Change Intensity Peak Jan-24’ for some insights and recommendations related to the Automation Program. I'd appreciate your input on whether this assessment feels accurate and if you agree with the proposed recommendations. If you have any alternate solutions, please feel free to share them.”I'd like you to review the linked conversation ’Change Intensity Peak Jan-24’ for some insights and recommendations related to the Automation Program. I'd appreciate your input on whether this assessment feels accurate and if you agree with the proposed recommendations. If you have any alternate solutions, please feel free to share them.`,
    onClick: () => console.log('clicked'),
  },
  render: Template,
};
