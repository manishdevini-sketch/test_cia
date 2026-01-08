import '@testing-library/jest-dom';
import '@testing-library/react';
import React from 'react';

jest.spyOn(React, 'useMemo').mockImplementation((fn) => fn()); // Always return the result of the function
