import { faker } from '@faker-js/faker';
import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect'
import { validateSchema } from '../utils/schema-validator';
import articleRequestPayload from '../request-objects/post-article.json'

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

  // create a local instance of the article data
  const requestPayload = JSON.parse(JSON.stringify(articleRequestPayload)) // create new object instead of directly referencing the original
  requestPayload.article.title = faker.lorem.sentence()
  requestPayload.description = faker.lorem.paragraph()
  requestPayload.body = faker.lorem.paragraphs({ min: 1, max: 5 })
  requestPayload.tagList = faker.lorem.words({ min: 1, max: 3 }).split(' ') // tagList expects an array

  const newArticleResponse = await api
    .path('/articles')
    .body(requestPayload)
    .postRequest(201)

  await expect(newArticleResponse).toMatchSchema('articles','POST_articles')

  expect(newArticleResponse.article.title).shouldEqual(requestPayload.article.title)
  const slug = newArticleResponse.article.slug

  // delete the article
  await api
    .path(`/articles/${slug}`)
    .deleteRequest(204)

})

test('Create, Update and Delete article', async ({ api }) => {

    // create an article for deletion

  // create a local instance of the article data
  const requestPayload = JSON.parse(JSON.stringify(articleRequestPayload)) // create new object instead of directly referencing the original
  requestPayload.article.title = faker.lorem.sentence()
  requestPayload.description = faker.lorem.paragraph()
  requestPayload.body = faker.lorem.paragraphs({ min: 1, max: 5 })
  requestPayload.tagList = faker.lorem.words({ min: 1, max: 3 }).split(' ') // tagList expects an array

  const newArticleResponse = await api
    .path('/articles')
    .body(requestPayload)
    .postRequest(201)

  const newArticlePayload = JSON.parse(JSON.stringify(newArticleResponse))
  newArticlePayload.article.slug = newArticleResponse.article.slug
  newArticlePayload.tagList = newArticleResponse.article.tagList.push(faker.lorem.words({ min: 1, max: 3 }).split(' ')) // tagList expects an array
  newArticlePayload.article.title = faker.lorem.sentence()
  newArticlePayload.description = faker.lorem.paragraph()
  newArticlePayload.body = faker.lorem.paragraphs({ min: 1, max: 5 })


  // const slugID = newArticleResponse.article.slug
  // const tagList = newArticleResponse.article.tagList

  const updateArticleResponse = await api
    .path(`/articles/${newArticlePayload.article.slug}`)
    .body(newArticlePayload)
    .putRequest(200)

  await expect(updateArticleResponse).toMatchSchema('articles','PUT_articles')

  const updatedSlugID = updateArticleResponse.article.slug
  expect(updatedSlugID).not.shouldEqual(newArticlePayload.article.slug)

  // delete the article
  await api
    .path(`/articles/${updatedSlugID}`)
    .deleteRequest(204)

})