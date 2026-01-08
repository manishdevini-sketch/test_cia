// components
import PageLayout from 'src/layouts/PageLayout';
import PageContent from 'src/app/(global)/faqs/PageContent';

// next
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQs',
};

function FrequentlyAskedQuestions() {
  return (
    <PageLayout title="FAQs" sx={{ paddingTop: '80px' }}>
      <PageContent />
    </PageLayout>
  );
}

export default FrequentlyAskedQuestions;
