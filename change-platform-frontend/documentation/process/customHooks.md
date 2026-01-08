```mermaid
sequenceDiagram
  participant Client
  participant CustomHook as Custom Hook
  participant SWR
  participant API
  participant Redux
  Client->>CustomHook: Invoke Hook (e.g., useProjects)
  Client->>CustomHook: Invoke API Mutation Method (e.g., updateProject)
  CustomHook->>SWR: Data Fetching Request
  CustomHook-->>CustomHook: Fallback to mockData if API itself failed to respond or response is not valid with the schema
  CustomHook->>SWR: Send Mutation Request (e.g., PUT)
  SWR->>API: API Request
  API-->>SWR: Return Data
  SWR-->>CustomHook: Store / Update Data in SWR Cache
  CustomHook->>SWR: Invoke mutate()
  CustomHook->>Redux: Update Redux (isLoading, errorMessage)
  Redux-->>CustomHook: Retrieve isLoading, errorMessage
  CustomHook-->>Client: Return Data and Methods
```
