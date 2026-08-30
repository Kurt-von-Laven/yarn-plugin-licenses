import { Configuration, Package } from '@yarnpkg/core'

import plugin, { shouldSkipPackage } from '../src/index'

describe('Yarn Licenses Audit Plugin', () => {
    it('exports a plugin', () => {
        expect(plugin).toBeDefined()
    })
})

describe('shouldSkipPackage', () => {
    const configuration = ({
        getSupportedArchitectures: () => ({
            os: ['linux'],
            cpu: ['x64'],
            libc: ['glibc'],
        }),
    } as unknown) as Configuration

    const isPackageCompatible = (pkg: Package) => {
        const { conditions } = (pkg as unknown) as {
            conditions: string | null
        }
        return !conditions?.includes('darwin')
    }

    it.each([
        ['compatible packages', 'os=linux & cpu=x64', true, false],
        ['incompatible packages', 'os=darwin & cpu=arm64', true, true],
        [
            'incompatible packages when filtering is disabled',
            'os=darwin',
            false,
            false,
        ],
        ['packages without conditions', null, true, false],
    ])('%s', (_name, conditions, skipIncompatible, expected) => {
        expect(
            shouldSkipPackage({
                configuration,
                isPackageCompatible,
                pkg: ({ conditions } as unknown) as Package,
                skipIncompatible,
            }),
        ).toBe(expected)
    })

    it('keeps packages when the Yarn runtime lacks compatibility support', () => {
        expect(
            shouldSkipPackage({
                configuration,
                pkg: ({} as unknown) as Package,
                skipIncompatible: true,
            }),
        ).toBe(false)
    })
})
