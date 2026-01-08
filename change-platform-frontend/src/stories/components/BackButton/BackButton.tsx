// react
import { useEffect } from 'react';

// next
import { useRouter } from 'next/navigation';

// mui
import { SxProps } from '@mui/material';

// components
import { RoundedButton } from 'src/stories/components/Button';

interface IBackButton {
  title?: string;
  sx?: SxProps;
  iconStyle?: SxProps;
}

export default function BackButton({ title, sx, iconStyle }: IBackButton) {
  const router = useRouter();

  useEffect(() => {
    const previousScrollPosition = sessionStorage.getItem('previousScrollPosition');
    if (previousScrollPosition) {
      const previousSection = document.querySelector(previousScrollPosition);
      if (previousSection) {
        previousSection.scrollIntoView({ behavior: 'smooth' });
      }
      sessionStorage.removeItem('previousScrollPosition');
    }
  }, []);

  const handleClick = () => {
    const currentSection = window.location.hash;
    sessionStorage.setItem('previousScrollPosition', currentSection);
    router.back();
  };

  return (
    <RoundedButton
      text={title ?? 'Back'}
      handleClick={handleClick}
      icon={'material-symbols:keyboard-arrow-left'}
      iconPosition="left"
      iconStyle={iconStyle}
      sx={sx}
    />
  );
}
