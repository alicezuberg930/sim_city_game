import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { commercialPrefixes, commercialSuffixes, commericalTypes, companyPrefixes, companySuffixes, companyTypes, firstNames, lastNames } from './constants'

const cn = (...inputs: ClassValue[]) => {
    return twMerge(clsx(inputs))
}

const generateCompanyName = () => {
    const prefix = companyPrefixes[Math.floor(Math.random() * companyPrefixes.length)];
    const suffix = companySuffixes[Math.floor(Math.random() * companySuffixes.length)];
    const companyType = companyTypes[Math.floor(Math.random() * companyTypes.length)];
    return prefix + ' ' + suffix + ' ' + companyType;
}

const generateCommercialName = () => {
    const prefix = commercialPrefixes[Math.floor(Math.random() * commercialPrefixes.length)];
    const suffix = commercialSuffixes[Math.floor(Math.random() * commercialSuffixes.length)];
    const companyType = commericalTypes[Math.floor(Math.random() * commericalTypes.length)];
    return prefix + ' ' + suffix + ' ' + companyType;
}

const generateRandomName = () => {
    const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    return randomFirstName + ' ' + randomLastName
}

export { cn, generateCompanyName, generateCommercialName, generateRandomName }