import reducer, { initialState, setIsSecondarySubNavbarVisible } from 'src/redux/slices/appState';

describe('appState slice', () => {
  it('should return the initial state', () => {
    expect(reducer(undefined, { type: undefined })).toEqual({
      isSecondarySubNavbarVisible: false,
    });
  });

  it('should handle setIsSecondarySubNavbarVisible to true', () => {
    const nextState = reducer(initialState, setIsSecondarySubNavbarVisible(true));
    expect(nextState.isSecondarySubNavbarVisible).toBe(true);
  });

  it('should handle setIsSecondarySubNavbarVisible to false', () => {
    const modifiedState = { isSecondarySubNavbarVisible: true };
    const nextState = reducer(modifiedState, setIsSecondarySubNavbarVisible(false));
    expect(nextState.isSecondarySubNavbarVisible).toBe(false);
  });
});
