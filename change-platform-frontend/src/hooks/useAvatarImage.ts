/* eslint-disable no-console */

'use client';

// react
import { useEffect, useState } from 'react';

// auth
import { getScopedAccessToken } from 'src/auth/msal';

// config
import config from '@/config';

export default function useAvatarImage() {
  const [imageUrl, setImageUrl] = useState<string | ArrayBuffer | null>('');
  const [imageInitial] = useState<string | null>('');
  const [graphImageAvailable, setGraphImageAvailable] = useState<boolean>(true);

  const getGroupDetails = async () => {
    // if graph profile image is 404, avoid continually requesting it
    if (!graphImageAvailable) return;

    const graphToken = await getScopedAccessToken(['openid', 'profile', 'User.Read']);

    // avoid attempting to get the graph profile info if token is null
    if (graphToken === null) return;

    try {
      const response = await fetch(config.graphProfilePic ?? '', {
        method: 'GET',
        headers: { Authorization: `Bearer ${graphToken}`, 'Content-Type': 'image/*' },
      });
      if (response && response.status === 200) {
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onload = () => {
          setImageUrl(reader.result);
        };
        reader.readAsDataURL(blob);
      } else if (response && response.status === 404) {
        setGraphImageAvailable(false);
        if (!imageInitial || imageInitial.length === 0) {
          setImageUrl('/assets/icons/navbar/default_pfp.svg'); // use placeholder pfp if user has no family or given name
        }
      }
    } catch (error) {
      console.log(`error in profile picture ${error}`);
    }
  };

  useEffect(() => {
    getGroupDetails(); // always fetch new pfp incase user changes account
  }, []);

  return {
    imageUrl,
    imageInitial,
  };
}
