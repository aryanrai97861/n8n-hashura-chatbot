import { NhostClient } from '@nhost/react'

// Nhost configuration
// Note: In a real application, these would be environment variables
const nhost = new NhostClient({
  subdomain: 'your-subdomain', // Replace with your Nhost subdomain
  region: 'us-east-1', // Replace with your Nhost region
})

export { nhost }

