import { faker } from '@faker-js/faker';
import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect'
import { getRandomArticle } from '../utils/data-generator';

test('Get articles', async ({ api }) => {

  const response = await api
    .path('/articles')
    .params({ limit: 10, offset: 0 })
    .getRequest(200)

  await expect(response).toMatchSchema('articles', 'GET_articles')

  expect(response.articles.length).shouldBeLessThanOrEqual(10);
  // console.log(response);
})



test('Get tags', async ({ api }) => {
  const response = await api
    .path('/tags')
    .getRequest(200);

  await expect(response).toMatchSchema('tags', 'GET_tags');
  expect(response.tags[0]).shouldEqual('Test');
  expect(response.tags.length).shouldBeLessThanOrEqual(10);
})



test('Create and Delete article', async ({ api }) => {

  // create an article for deletion
  const requestPayload = getRandomArticle()

  const articleResponse = await api
    .path('/articles')
    .body(requestPayload)
    .postRequest(201)

  await expect(articleResponse).toMatchSchema('articles', 'POST_articles')

  expect(articleResponse.article.title).shouldEqual(requestPayload.article.title)
  const slug = articleResponse.article.slug

  // delete the article
  await api
    .path(`/articles/${slug}`)
    .deleteRequest(204)

})

test('Create, Update and Delete article', async ({ api }) => {

  // create an article for deletion
  const requestPayload = getRandomArticle()

  const createArticleResponse = await api
    .path('/articles')
    .body(requestPayload)
    .postRequest(201)

  await expect(createArticleResponse).toMatchSchema('articles', 'POST_articles')

  expect(createArticleResponse.article.title).toEqual(requestPayload.article.title)

  const updateArticleRequestPayload = {
    article: {
      ...getRandomArticle().article,
      slug: createArticleResponse.article.slug,
    },
  };
  updateArticleRequestPayload.article.tagList = [
    ...createArticleResponse.article.tagList,
    ...faker.lorem.words({ min: 1, max: 3 }).split(' '),
  ] // tagList expects an array

  const updateArticleResponse = await api
    .path(`/articles/${createArticleResponse.article.slug}`)
    .body(updateArticleRequestPayload)
    .putRequest(200)

  await expect(updateArticleResponse).toMatchSchema('articles', 'PUT_articles')

  const updatedSlugID = updateArticleResponse.article.slug
  expect(updatedSlugID).not.shouldEqual(createArticleResponse.article.slug)

  // delete the article
  await api
    .path(`/articles/${updatedSlugID}`)
    .deleteRequest(204)

})