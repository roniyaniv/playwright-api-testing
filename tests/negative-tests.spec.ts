import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect'


[
  { username: 'dd', usernameErrorMessage: 'is too short (minimum is 3 characters)' },
  { username: 'ddd', usernameErrorMessage: '' },
  { username: 'dddddddddddddddddddd', usernameErrorMessage: '' },
  { username: 'ddddddddddddddddddddd', usernameErrorMessage: 'is too long (maximum is 20 characters)' },
].forEach(({ username, usernameErrorMessage }) => {

  test(`Error message validation ${username}`, async ({ api }) => {

    const newUserResponse = await api
      .path('/users')
      .body({
        "user": {
          "email": "d",
          "username": username,
          "password": "d"
        }
      })
      .clearAuth()
      .postRequest(422)

    console.log(newUserResponse)

    await expect(newUserResponse).toMatchSchema('users', 'POST_users_422')

    if (usernameErrorMessage !== '') {
      // console.log(newUserResponse.errors.username[0])
      await expect(newUserResponse.errors.username[0]).shouldEqual(usernameErrorMessage)

    } else {
      await expect(newUserResponse.errors).not.toHaveProperty('username')
    }
  })
})


