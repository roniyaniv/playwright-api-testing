import { faker } from '@faker-js/faker';
import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect'
import { validateSchema } from '../utils/schema-validator';


test('Get articles', async ({ api }) => {

  const response = await api
    .path('/articles')
    .params({ limit: 10, offset: 0 })
    .getRequest(200)

  await expect(response).toMatchSchema('articles','GET_articles')

  expect(response.articles.length).shouldBeLessThanOrEqual(10);
  // console.log(response);
})

test('Get tags', async ({ api }) => {
  const response = await api
    .path('/tags')
    .getRequest(200)

  await expect(response).toMatchSchema('tags','GET_tags')
  expect(response.tags[0]).shouldEqual('Test');
  expect(response.tags.length <= 10)
});



test('Create and Delete article', async ({ api }) => {

  // create an article for deletion

  const articleTitle = faker.lorem.sentence()

  const newArticleResponse = await api
    .path('/articles')
    .body({
      "article": {
        "title": articleTitle,
        "description": faker.lorem.paragraph(),
        "body": faker.lorem.paragraphs({ min: 1, max: 5 }),
        "tagList": faker.lorem.words({ min: 1, max: 3 }).split(' ') // tagList expects an array
      }
    })
    .postRequest(201)

  await expect(newArticleResponse).toMatchSchema('articles','POST_articles')

  expect(newArticleResponse.article.title).shouldEqual(articleTitle)
  const slug = newArticleResponse.article.slug

  // delete the article
  await api
    .path(`/articles/${slug}`)
    .deleteRequest(204)

})

test('Create, Update and Delete article', async ({ api }) => {

  const articleTitle = faker.lorem.sentence()

  const newArticleResponse = await api
    .path('/articles')
    .body({
      "article": {
        "title": articleTitle,
        "description": faker.lorem.paragraph(),
        "body": faker.lorem.paragraphs({ min: 1, max: 5 }),
        "tagList": faker.lorem.words({ min: 1, max: 3 }).split(' ') // tagList expects an array
      }
    })
    .postRequest(201)

  const slugID = newArticleResponse.article.slug
  const tagList = newArticleResponse.article.tagList

  const updateArticleResponse = await api
    .path(`/articles/${slugID}`)
    .body({
      "article": {
        "slug": slugID,
        "title": faker.lorem.sentence(),
        "description": faker.lorem.paragraph(),
        "body": faker.lorem.paragraphs({ min: 1, max: 5 }),
        "tagList": tagList.push(faker.lorem.words({ min: 1, max: 3 }).split(' ')) // tagList expects an array
      }
    })
    .putRequest(200)

  await expect(updateArticleResponse).toMatchSchema('articles','PUT_articles')

  const updatedSlugID = updateArticleResponse.article.slug
  expect(updatedSlugID).not.shouldEqual(slugID)

  // delete the article
  await api
    .path(`/articles/${updatedSlugID}`)
    .deleteRequest(204)

})