import { supabase } from './supabase';

export async function updateSiteAssets() {
  try {
    const { data: settings, error } = await supabase
      .from('site_settings')
      .select('setting_key, image_url');

    if (error) {
      console.error('Error fetching site settings:', error);
      return;
    }

    if (!settings || settings.length === 0) {
      return;
    }

    settings.forEach((setting) => {
      const { setting_key, image_url } = setting;

      if (!image_url) return;

      switch (setting_key) {
        case 'favicon': {
          const faviconLink = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
          if (faviconLink) {
            faviconLink.href = image_url;
          } else {
            const newFavicon = document.createElement('link');
            newFavicon.rel = 'icon';
            newFavicon.type = 'image/png';
            newFavicon.href = image_url;
            document.head.appendChild(newFavicon);
          }
          break;
        }

        case 'apple_touch_icon': {
          const appleTouchIcon = document.querySelector("link[rel='apple-touch-icon']") as HTMLLinkElement;
          if (appleTouchIcon) {
            appleTouchIcon.href = image_url;
          } else {
            const newAppleTouchIcon = document.createElement('link');
            newAppleTouchIcon.rel = 'apple-touch-icon';
            newAppleTouchIcon.href = image_url;
            document.head.appendChild(newAppleTouchIcon);
          }
          break;
        }

        case 'og_image': {
          let ogImage = document.querySelector("meta[property='og:image']") as HTMLMetaElement;
          if (ogImage) {
            ogImage.content = image_url;
          } else {
            ogImage = document.createElement('meta');
            ogImage.setAttribute('property', 'og:image');
            ogImage.content = image_url;
            document.head.appendChild(ogImage);
          }

          let twitterImage = document.querySelector("meta[name='twitter:image']") as HTMLMetaElement;
          if (twitterImage) {
            twitterImage.content = image_url;
          } else {
            twitterImage = document.createElement('meta');
            twitterImage.setAttribute('name', 'twitter:image');
            twitterImage.content = image_url;
            document.head.appendChild(twitterImage);
          }
          break;
        }
      }
    });
  } catch (error) {
    console.error('Error updating site assets:', error);
  }
}
