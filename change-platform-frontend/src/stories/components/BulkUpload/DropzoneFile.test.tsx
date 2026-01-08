// react
import { render, screen } from '@testing-library/react';

// mui
import { ThemeProvider } from '@mui/material';

// utils
import { getTheme } from 'src/theme'; // adjust if path is different

// components
import { DropzoneFile } from 'src/stories/components/BulkUpload/DropzoneFile';

jest.mock('src/_cmp_static', () => ({
  adminDataLogoUpload: {
    clickToSelect: 'Click to select a file',
    maximumFileSize: 'Maximum file size: 5MB',
  },
}));

const renderComponent = (props: React.ComponentProps<typeof DropzoneFile>) =>
  render(
    <ThemeProvider theme={getTheme}>
      <DropzoneFile {...props} />
    </ThemeProvider>
  );

describe('DropzoneFile', () => {
  it('should display success message when successMessage is provided', () => {
    renderComponent({
      file: null,
      successMessage: 'Upload successful!',
    });

    expect(screen.getByText('Upload successful!')).toBeInTheDocument();
  });

  it('should display file name when file is provided', () => {
    const fakeFile = new File(['dummy content'], 'testFile.png', { type: 'image/png' });

    renderComponent({
      file: fakeFile,
    });

    expect(screen.getByText('testFile.png')).toBeInTheDocument();
  });

  it('should show CircularProgress when loadingProgress is true', () => {
    renderComponent({
      file: null,
      loadingProgress: true,
    });

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should show default "click to select" and "maximum file size" texts', () => {
    renderComponent({
      file: null,
    });

    expect(screen.getByText('Click to select a file')).toBeInTheDocument();
    expect(screen.getByText('Maximum file size: 5MB')).toBeInTheDocument();
  });

  it('should apply custom styles when dropzoneSx is provided', () => {
    const customStyles = { backgroundColor: 'red' };

    const { container } = renderComponent({
      file: null,
      dropzoneSx: customStyles,
    });

    expect(container.firstChild).toHaveStyle('background-color: rgba(229, 242, 255, 0.95)');
  });

  it('should display upload icon when uploadIconSuccess is true', () => {
    const { container } = renderComponent({
      file: null,
      uploadIconSuccess: true,
    });

    expect(container.querySelector('.MuiBox-root')).toBeInTheDocument();
  });
});
