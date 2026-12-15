import { Icon } from './Icon'
import type { IconProps } from './Icon'

// Two lines crossing: draw one at random
export const RandomPickIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 7h3.5c2.5 0 4 1.5 5.5 4s3 6 6 6H21" />
    <path d="M18 14l3 3-3 3" />
    <path d="M3 17h3.5c1.5 0 2.6-.6 3.5-1.6" />
    <path d="M14 8.6C14.9 7.6 16 7 17.5 7H21" />
    <path d="M18 4l3 3-3 3" />
  </Icon>
)
