// components
import { PageHeader } from 'src/stories/components/PageHeader';

// mock
import { cINoDataState } from 'src/_cmp_static';

function CiProjectInsightsNoContent() {
  return (
    <PageHeader
      title={cINoDataState?.cIProjectInsightsNoData?.title}
      description={cINoDataState?.cIProjectInsightsNoData?.subTitle}
    />
  );
}

export default CiProjectInsightsNoContent;
