# Introduction

The validator is based on the zod library. Check out the [Basic usage](https://www.npmjs.com/package/zod#basic-usage) section.

Our style guide is as follows:

- define schemas only once
- do not define typescript types
- generally allow for additional parameters
- export the type and the schema
- define a default initial parameter if no data is sent
- use names similar to the API
- follow the naming pattern
  - schema: "\<Page>\<Section>\<ParameterName>" in CamelCase
  - type (inferred): "T\<SchemaName>" in CamelCase
  - file: "/validator\<page-name>\schemas.tsx"

# Minimum implementation

This is a sample implementation of how to use zod in our project.

```
import { z } from 'zod';

// this should be fetched from the API
const sampleData = {
  Title: [
    {
      SomeField: 'Some Value',
    },
  ],
  Content: [
    {
      Title: 'Single Asset Manual Addition',
      ProjectID: 6,
      ChangeImpactID: 12,
      Average: 2,
      Category: 'Low',
    },
  ],
};

// schema definition
const ChangeImpactsHeatmapSample = z.object({
  AverageCategoryScore: z.array(
    z.object({
      SomeField: z.string(),
    })
  ),
  changeImpactDetails: z.array(
    z.object({
      Title: z.string(),
      ProjectID: z.number(),
      ChangeImpactID: z.number(),
      Average: z.number(),
      Category: z.string(),
    })
  ),
});

// type inference
export type TChangeImpactsHeatmapSample = z.infer<
  typeof ChangeImpactsHeatmapSample
>;

const parsed = ChangeImpactsHeatmapSample.parse(sampleData);

export default parsed;

```
