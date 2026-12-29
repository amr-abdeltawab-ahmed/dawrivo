import { Link } from 'react-router'
import Layout from '@/components/Layout'

export default function NotFound() {
  return (
    <Layout title="المشهد ده مش موجود">
      <p className="mb-6 text-ink-soft">العنوان ده مش عندنا. يمكن فيه حرف غلط.</p>
      <Link to="/" className="gold inline-flex min-h-12 items-center px-8">
        ارجعوا للمسرح
      </Link>
    </Layout>
  )
}
