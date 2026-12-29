import type { ButtonHTMLAttributes } from 'react'
import { buttonClass } from './button-class'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'gold' | 'ghost' }

export default function Button({ variant = 'gold', className, type = 'button', ...props }: Props) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />
}
