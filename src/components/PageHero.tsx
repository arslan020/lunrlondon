import { Fragment, type ReactNode } from 'react'
import Button from './Button'

interface PageHeroProps {
  eyebrow?: string
  heading: string
  highlight?: string
  subtext: string
  buttonLabel?: string
  buttonTo?: string
  children?: ReactNode
  below?: ReactNode
  video?: string
  image?: string
  imagePosition?: string
  imageFit?: 'cover' | 'contain' | 'natural'
  videoClassName?: string
  contentClassName?: string
  scrim?: 'default' | 'soft'
}

function PageHero({
  eyebrow,
  heading,
  highlight,
  subtext,
  buttonLabel = 'Book Now',
  buttonTo = '/book',
  children,
  below,
  video,
  image,
  imagePosition = 'object-center',
  imageFit = 'cover',
  videoClassName = '',
  contentClassName = 'pb-12 sm:pb-16 lg:pb-20',
  scrim = 'default',
}: PageHeroProps) {
  const natural = imageFit === 'natural' && Boolean(image) && !video

  let renderedHeading: ReactNode = heading
  if (highlight && heading.includes(highlight)) {
    const parts = heading.split(highlight)
    renderedHeading = parts.map((part, index) => (
      <Fragment key={index}>
        {part}
        {index < parts.length - 1 && <em className="font-serif italic text-brand-primary">{highlight}</em>}
      </Fragment>
    ))
  }

  return (
    <section
      className={
        natural
          ? 'relative min-h-[100svh] overflow-hidden bg-neutral-950'
          : 'relative flex min-h-[100svh] items-end overflow-hidden bg-neutral-950'
      }
    >
      {video ? (
        <video
          className={`absolute inset-0 h-full w-full object-cover ${videoClassName}`}
          src={video}
          poster={image || undefined}
          autoPlay
          preload="auto"
          muted
          loop
          playsInline
        />
      ) : natural ? (
        <img
          src={image ?? ''}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center brightness-110"
        />
      ) : image ? (
        <img src={image} alt="" className={`absolute inset-0 h-full w-full brightness-110 ${imageFit === 'contain' ? 'object-contain' : 'object-cover'} ${imagePosition}`} />
      ) : image == null ? (
        <img src="/images/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover brightness-110" />
      ) : null}
      <div className={`absolute inset-0 ${scrim === 'soft' ? 'bg-black/10' : 'bg-black/25'}`} />
      <div
        className={`absolute inset-0 bg-gradient-to-t ${
          scrim === 'soft' ? 'from-black/35 via-black/10 to-transparent' : 'from-black/75 via-black/30 to-black/10'
        }`}
      />

      <div
        className={
          natural
            ? 'absolute inset-x-0 bottom-0 z-10 mx-auto w-full max-w-content px-4 pb-10 sm:px-6 sm:pb-14'
            : `relative z-10 mx-auto w-full max-w-content px-4 pt-32 sm:px-6 ${contentClassName}`
        }
      >
        <div className="max-w-4xl text-left">
          {eyebrow && (
            <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-primary">
              {eyebrow}
            </span>
          )}
          <h1 className="max-w-full text-wrap font-serif text-[clamp(2.05rem,1.4rem+2.6vw,3rem)] font-medium leading-[1.15] text-white [text-wrap:wrap]">
            {renderedHeading}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base">{subtext}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Button to={buttonTo}>{buttonLabel}</Button>
            {children}
          </div>
          {below && <div className="mt-5">{below}</div>}
        </div>
      </div>
    </section>
  )
}

export default PageHero
