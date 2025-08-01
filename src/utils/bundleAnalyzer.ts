// Bundle Analysis Utilities
// Simple bundle size tracking for performance monitoring

export interface BundleInfo {
  totalSize: number
  chunkSizes: Record<string, number>
  resourceCounts: Record<string, number>
  cacheStatus: Record<string, boolean>
}

export class BundleAnalyzer {
  private static instance: BundleAnalyzer
  
  static getInstance(): BundleAnalyzer {
    if (!BundleAnalyzer.instance) {
      BundleAnalyzer.instance = new BundleAnalyzer()
    }
    return BundleAnalyzer.instance
  }

  analyzeBundleSize(): BundleInfo {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    
    let totalSize = 0
    const chunkSizes: Record<string, number> = {}
    const resourceCounts: Record<string, number> = {}
    const cacheStatus: Record<string, boolean> = {}

    resources.forEach(resource => {
      const size = resource.transferSize || 0
      const isCached = resource.transferSize === 0 && resource.decodedBodySize > 0
      
      totalSize += size
      
      // Categorize resources
      const type = this.getResourceType(resource.name)
      resourceCounts[type] = (resourceCounts[type] || 0) + 1
      chunkSizes[type] = (chunkSizes[type] || 0) + size
      
      // Track cache status
      if (resource.name.includes('chunk') || resource.name.includes('.js')) {
        cacheStatus[resource.name] = isCached
      }
    })

    return {
      totalSize,
      chunkSizes,
      resourceCounts,
      cacheStatus
    }
  }

  private getResourceType(url: string): string {
    if (url.includes('.js')) return 'javascript'
    if (url.includes('.css')) return 'stylesheet'
    if (url.match(/\.(png|jpg|jpeg|gif|svg|webp)$/i)) return 'image'
    if (url.match(/\.(woff|woff2|ttf|eot)$/i)) return 'font'
    return 'other'
  }

  reportBundleSize() {
    const info = this.analyzeBundleSize()
    
    console.group('📦 Bundle Analysis')
    console.log(`Total size: ${(info.totalSize / 1024).toFixed(2)} KB`)
    console.log('Chunk sizes:', Object.entries(info.chunkSizes).map(([type, size]) => 
      `${type}: ${(size / 1024).toFixed(2)} KB`
    ).join(', '))
    console.log('Resource counts:', info.resourceCounts)
    console.log('Cache status:', info.cacheStatus)
    console.groupEnd()

    return info
  }
}

export const bundleAnalyzer = BundleAnalyzer.getInstance()
export const analyzeBundleSize = bundleAnalyzer.analyzeBundleSize.bind(bundleAnalyzer)
export const reportBundleSize = bundleAnalyzer.reportBundleSize.bind(bundleAnalyzer)