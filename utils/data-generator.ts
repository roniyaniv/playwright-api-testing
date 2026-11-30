import { faker } from '@faker-js/faker';
import articleRequestPayload from '../request-objects/post-article.json'

export function getRandomArticle() {
  const articleObject = structuredClone(articleRequestPayload)
  articleObject.article.title = faker.lorem.sentence()
  articleObject.article.description = faker.lorem.paragraph()
  articleObject.article.body = faker.lorem.paragraphs({ min: 1, max: 5 })
  articleObject.article.tagList = faker.lorem.words({ min: 1, max: 3 }).split(' ') // tagList expects an array

  return articleObject
}