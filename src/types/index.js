// Мы можем использовать JSDoc для описания структур данных
/**
 * @typedef {Object} Candidate
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} city
 * @property {number} experience
 * @property {string} resumeText
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Vacancy
 * @property {string} id
 * @property {string} title
 * @property {string} city
 * @property {number} experienceRequired
 * @property {string} employmentType
 * @property {string} salaryRange
 * @property {string} description
 * @property {string[]} requirements
 */

/**
 * @typedef {Object} Application
 * @property {string} id
 * @property {Candidate} candidate
 * @property {Vacancy} vacancy
 * @property {'pending' | 'chat' | 'completed' | 'accepted' | 'rejected'} status
 * @property {number} relevanceScore
 * @property {string} analysisSummary
 * @property {string[]} mismatchReasons
 * @property {string} createdAt
 */

/**
 * @typedef {Object} ChatMessage
 * @property {string} id
 * @property {string} sessionId
 * @property {string} content
 * @property {boolean} isBot
 * @property {string} timestamp
 * @property {string} [questionType]
 */

/**
 * @typedef {Object} ChatSession
 * @property {string} id
 * @property {string} applicationId
 * @property {ChatMessage[]} messages
 * @property {number} currentStep
 * @property {number} totalSteps
 * @property {boolean} isCompleted
 */