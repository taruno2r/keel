import { useState, type HTMLAttributes, type ImgHTMLAttributes } from 'react'
import './Avatar.css'

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * Figma `image` = `true`: the photo's URL, cropped to fill the circle. Leave it out (Figma `image` =
   * `false`) to show the fallback. If the photo can't load, the fallback shows instead.
   */
  src?: string
  /**
   * Sharper versions of the photo for high-resolution screens, like
   * `"photo-64.jpg 2x, photo-96.jpg 3x"`. The avatar is 32px, so send a 64px photo for 2x and a 96px
   * photo for 3x. Only used when `src` is set.
   */
  srcSet?: string
  /**
   * Any other attribute for the photo's `<img>`, like `loading="lazy"`, `crossOrigin` or
   * `referrerPolicy`. Props on the avatar itself go to its outer element instead.
   */
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt' | 'className'>
  /**
   * Same as Figma `fallback`: the person's initials, one or two letters, shown when there's no photo.
   */
  fallback: string
  /**
   * Who the avatar is, like “Taylor Owens”. It's the photo's alt text, and what screen readers announce
   * for the fallback. Leave it out when the name is already shown next to the avatar, so it isn't read
   * twice.
   */
  alt?: string
}

/**
 * Use an avatar to show who a person is, like the author of a comment or the signed-in user. It shows
 * their photo, or their initials when there's no photo. When the person's name isn't shown next to
 * the avatar, give it an accessible name with `alt`.
 */
export function Avatar({ src, srcSet, imgProps, fallback, alt, className, ...rest }: AvatarProps) {
  // Remember which URL failed, so a new src gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = Boolean(src) && failedSrc !== src
  const classes = ['keel-avatar', !showImage && 'keel-avatar--fallback', className].filter(Boolean).join(' ')

  if (showImage) {
    return (
      <span className={classes} {...rest}>
        <img
          {...imgProps}
          className="keel-avatar__image"
          src={src}
          srcSet={srcSet}
          alt={alt ?? ''}
          onError={(event) => {
            setFailedSrc(src)
            imgProps?.onError?.(event)
          }}
        />
      </span>
    )
  }
  return (
    <span className={classes} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} {...rest}>
      <span aria-hidden="true">{fallback}</span>
    </span>
  )
}
