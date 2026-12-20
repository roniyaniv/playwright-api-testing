import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect'
import { getRandomArticle } from '../utils/data-generator';

test('Delete article', async ({ api }) => {
  // create an article for deletion
  const requestPayload = getRandomArticle()

  const articleResponse = await api
    .path('/articles')
    .body(requestPayload)
    .postRequest(201)

  await expect(articleResponse).toMatchSchema('articles', 'POST_articles')

  const slug = articleResponse.article.slug

  // delete the article
  await api
    .path(`/articles/${slug}`)
    .deleteRequest(204)
})