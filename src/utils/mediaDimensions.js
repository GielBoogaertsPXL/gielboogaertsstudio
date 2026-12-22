import dimensions from '@/data/media-dimensions.json'

export function getMediaDimensions(src) {
    if (typeof src !== 'string' || !src) {
        return {}
    }

    return dimensions[src] || {}
}