# **What is it?**

We are using [storybook](https://storybook.js.org/) to build our components and render them in various UI use-cases.
Whenever you need to create a new component that can be used in more than one place in the code: **use storybook**.

# **How to run it**

Run `npm run storybook` and it will open a website to the locally hosted server.

# **Get started with Storybook**

1. Have a look at the [get started guide](https://storybook.js.org/docs/react/get-started/whats-a-story)
2. Follow [storybook's official tutorials](https://storybook.js.org/tutorials/)
3. Have a look at other [storybook showcases](https://storybook.js.org/showcase)

# **Our approach**

_dev workflow_:

1. Create a storybook component
2. Create a story for one use-case
3. Refine the component according to the requirements
4. Add additional stories to cover the use-cases in the code
5. Refactor and implement this component into the places that should make use of it
6. Get dev feedback on the component through a PR by the dev team
7. Get design feedback on the component through the deployed storybook link by the design team

_Folder structure_:
Check if there is a similar component in `src/stories/components/` already. If so, use that component to extend it with your additional requirements. Add your use-case as a story into the `src/stories/components/SimilarComponent/SimilarComponent.stories.tsx` file.
If not, create a new folder `src/stories/components/YourComponent/`. In there create the following files:

- `src/stories/components/YourComponent/YourComponent.tsx`
- `src/stories/components/YourComponent/YourComponent.stories.tsx`

If the component is going to be very complex, you can put the styling into a separated file called `YourComponent.styles.tsx`. For a hint on how to do this, check out [this link](https://mui-treasury.com/styles/select/).

More information on our [wiki](https://dev.azure.com/fableplus/CMP/_wiki/wikis/CMP.wiki/113/Storybook).
